using System.Diagnostics;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace Mfa;

public static class Program
{
    public const string Version = "0.1.0";

    /// <summary>Estado que consulta la página (servidor local de solo lectura). Se alimenta desde Log.</summary>
    public static readonly StatusHub Hub = new();

    static void Log(string m) { Console.WriteLine($"{DateTime.Now:HH:mm:ss} {m}"); Hub.OnLog(m); }

    public static async Task<int> Main(string[] args)
    {
        // Paquete MSIX (Microsoft Store): Windows entrega solo la URL mfa-connector://..., sin el verbo "protocol".
        if (args.Length > 0 && args[0].StartsWith("mfa-connector:", StringComparison.OrdinalIgnoreCase)) args = new[] { "protocol", args[0] };
        string cmd = args.Length > 0 ? args[0].ToLowerInvariant() : "help";
        if (args.Contains("--background")) BackgroundLog.Enable();   // sin ventana: el registro va a connector.log
        try
        {
            return cmd switch
            {
                "login" => await Login(),
                "logout" => Logout(),
                "run" => await Run(),
                "launch" => await Launch(false),
                "protocol" => await Protocol(args),
                "stop" => Stop(),
                "install" => Installer.Install(),
                "uninstall" => Installer.Uninstall(),
                "simulate" => await Simulate(args.Skip(1).ToArray()),
                "status" => Status(),
                _ => Help(),
            };
        }
        catch (Exception e) { Console.Error.WriteLine("Error: " + e.Message); return 1; }
    }

    static int Help()
    {
        Console.WriteLine($"""
            My Flight Academy - conector MSFS 2024 v{Version}
              login                  Inicia sesión (una vez). Guarda solo el refresh token, cifrado con DPAPI.
              run                    Conecta con MSFS 2024, detecta vuelos y los sincroniza.
              install                Copia el conector y registra mfa-connector:// (una vez, sin administrador).
              launch                 Comprueba sesión (pide correo y contraseña solo si hace falta) y arranca en segundo plano.
              stop                   Pide al conector en ejecución que se detenga.
              uninstall              Quita el registro de mfa-connector://.
              simulate [--send] [--pause]
                                     Vuelo sintético SIN MSFS. Sin --send solo muestra el registro (no escribe en Supabase).
              status                 Estado de sesión, cola y compilación.
              logout                 Borra la sesión local.
            """);
        return 0;
    }

    // ── login / logout / status ───────────────────────────────────────────────────────────
    static async Task<int> Login()
    {
        var old = ConfigStore.Load();
        var pub = PublicConfig.Load();   // mfa-public.json (datos públicos); si existe, no se pregunta nada de esto
        string url = Environment.GetEnvironmentVariable("MFA_SUPABASE_URL") ?? pub?.Url ?? old?.SupabaseUrl
            ?? Ask("URL del proyecto Supabase (https://xxxx.supabase.co): ", null);
        string anon = Environment.GetEnvironmentVariable("MFA_SUPABASE_ANON_KEY") ?? pub?.AnonKey ?? old?.AnonKey
            ?? Ask("Clave pública (anon/publishable, NUNCA la service_role): ", null);
        if (!Uri.TryCreate(url, UriKind.Absolute, out var u) || (u.Scheme != "https" && !u.IsLoopback))
            throw new InvalidOperationException("La URL debe ser https://... (http solo para localhost).");
        if (anon.StartsWith("sb_secret_", StringComparison.Ordinal))
            throw new InvalidOperationException("Eso es una clave secreta. Usa solo la clave pública (anon/publishable).");
        string email = Ask("Email: ", old?.Email);
        string pass = ReadSecret("Contraseña: ");

        var ar = await SupabaseClient.LoginAsync(url, anon, email, pass);
        ConfigStore.Save(new Config { SupabaseUrl = url.TrimEnd('/'), AnonKey = anon, UserId = ar.User!.Id, Email = email });
        Secret.Save(ar.RefreshToken);
        Console.WriteLine($"Sesión iniciada. user_id = {ar.User.Id}");
        Console.WriteLine("La contraseña no se guarda; solo el refresh token cifrado.");
        return 0;
    }

    static int Logout() { Secret.Delete(); Console.WriteLine("Sesión local borrada. La cola pendiente (outbox) se conserva."); return 0; }

    static int Status()
    {
        var cfg = ConfigStore.Load();
        Console.WriteLine($"Carpeta de datos : {Paths.Home}");
        Console.WriteLine($"Proyecto         : {(cfg is null ? "(sin configurar: ejecuta login)" : cfg.SupabaseUrl)}");
        Console.WriteLine($"Usuario          : {(cfg is null ? "-" : cfg.Email + " / " + cfg.UserId)}");
        Console.WriteLine($"Sesión guardada  : {(Secret.Load() != null ? "sí" : "no")}");
        Console.WriteLine($"En ejecución     : {(SingleInstance.IsRunning() ? "sí" : "no")}   (estado local: http://127.0.0.1:{StatusServer.DefaultPort}/status)");
        Console.WriteLine($"Protocolo        : {Installer.RegisteredCommand() ?? "no registrado (ejecuta install)"}");
        Directory.CreateDirectory(Paths.OutboxDir);
        Console.WriteLine($"Vuelos en cola   : {Directory.GetFiles(Paths.OutboxDir, "*.json").Length}");
        string rej = Path.Combine(Paths.OutboxDir, "rejected");
        Console.WriteLine($"Vuelos rechazados: {(Directory.Exists(rej) ? Directory.GetFiles(rej, "*.json").Length : 0)}");
#if HAS_SIMCONNECT
        Console.WriteLine("SimConnect       : compilado CON SDK de MSFS 2024");
#else
        Console.WriteLine("SimConnect       : compilado SIN SDK (solo 'simulate')");
#endif
        return 0;
    }

    // ── run ───────────────────────────────────────────────────────────────────────────────
    static async Task<int> Run()
    {
        using var instance = SingleInstance.TryAcquire();
        if (instance is null) { Console.WriteLine("Ya hay un conector en ejecución."); return 0; }
        var cfg = ConfigStore.Load();
        if (cfg is null) { Console.Error.WriteLine("Primero ejecuta: MfaConnector login"); return 2; }
        var client = new SupabaseClient(cfg);
        if (!client.HasSession) Log("AVISO: no hay sesión. Los vuelos se guardarán en cola hasta que ejecutes 'login'.");
        var outbox = new Outbox(client, Log);

        // Estado local de solo lectura para la página (no acepta comandos)
        Hub.Configured = true; Hub.UserId = cfg.UserId.ToString();
        Hub.HasSession = () => client.HasSession; Hub.Pending = () => outbox.Pending; Hub.Rejected = () => outbox.Rejected;
        using var statusServer = StatusServer.TryStart(Hub, PublicConfig.Load()?.Origins ?? Array.Empty<string>(), Log);

        using var cts = new CancellationTokenSource();
        Console.CancelKeyPress += (_, e) => { e.Cancel = true; cts.Cancel(); };
        StopSignal.Watch(cts, Log);   // "Detener" en la página escribe stop.flag
        var sync = outbox.RunAsync(cts.Token);

#if HAS_SIMCONNECT
        var src = new MsfsSource(Log);
        var tracker = new FlightTracker(src, Log);
        src.Tracker = tracker;
        tracker.Completed += f =>
        {
            try { outbox.Enqueue(FlightRow.From(f, cfg.UserId)); }
            catch (Exception e) { Log("No se pudo guardar el vuelo en la cola local: " + e.Message); }
        };
        Log("Conector activo. Ctrl+C para salir.");
        await Task.Run(() => src.Run(cts.Token));
#else
        Console.Error.WriteLine("Este ejecutable se compiló SIN el SDK de MSFS 2024 (variable MSFS2024_SDK). Ver docs/connector.md.");
        Hub.Fatal("Este ejecutable se compiló sin SimConnect: usa el paquete publicado con el SDK de MSFS 2024.");
        cts.Cancel();
#endif
        await sync;
        return 0;
    }

    // ── launch / protocol (botón de la página) ────────────────────────────────────────────
    /// <summary>Comprueba configuración y sesión (pide correo y contraseña solo si hace falta) y deja el
    /// conector funcionando en segundo plano, sin ventana. Es lo que ejecuta mfa-connector://start.</summary>
    static async Task<int> Launch(bool forceLogin)
    {
        if (SingleInstance.IsRunning()) { Console.WriteLine("El conector ya está en ejecución."); return 0; }
        Console.WriteLine("My Flight Academy · conector MSFS 2024");

        var pub = PublicConfig.Load();
        if (PublicConfig.Problem is { } prob) Console.Error.WriteLine("mfa-public.json: " + prob);
        var cfg = ConfigStore.Load();
        bool envCfg = !string.IsNullOrEmpty(Environment.GetEnvironmentVariable("MFA_SUPABASE_URL"))
                   && !string.IsNullOrEmpty(Environment.GetEnvironmentVariable("MFA_SUPABASE_ANON_KEY"));
        bool sessionOk = false;
        Hub.Configured = pub != null || cfg != null || envCfg;
        Hub.HasSession = () => sessionOk;

        // Mientras se prepara la sesión, este proceso responde el estado (needs_config / needs_login).
        using (var setup = StatusServer.TryStart(Hub, pub?.Origins ?? Array.Empty<string>(), Log))
        {
            bool sameProject = cfg != null && (pub is null
                || (string.Equals(cfg.SupabaseUrl.TrimEnd('/'), pub.Url, StringComparison.OrdinalIgnoreCase) && cfg.AnonKey == pub.AnonKey));
            if (!forceLogin && sameProject && Secret.Load() != null)
            {
                var r = await new SupabaseClient(cfg!).CheckSessionAsync(CancellationToken.None);
                sessionOk = r != SendResult.AuthRequired;     // Retry = sin internet: se arranca y se reintenta solo
                Hub.UserId = cfg!.UserId.ToString();
            }
            for (int attempt = 0; !sessionOk && attempt < 3; attempt++)
            {
                Console.WriteLine(attempt == 0
                    ? "Inicia sesión con la misma cuenta de My Flight Academy (solo esta vez)."
                    : "Inténtalo de nuevo.");
                try
                {
                    await Login();
                    cfg = ConfigStore.Load();
                    Hub.Configured = true; Hub.UserId = cfg?.UserId.ToString(); sessionOk = true;
                }
                catch (Exception e) { Console.Error.WriteLine(e.Message); }
            }
        }   // aquí se libera el puerto antes de arrancar el conector real

        if (!sessionOk)
        {
            Console.Error.WriteLine("No se pudo iniciar sesión. Pulsa Enter para cerrar esta ventana.");
            if (!Console.IsInputRedirected) Console.ReadLine();
            return 1;
        }

        string exe = Environment.ProcessPath ?? Path.Combine(AppContext.BaseDirectory, "MfaConnector.exe");
        Process.Start(new ProcessStartInfo(exe, "run --background")
        { UseShellExecute = false, CreateNoWindow = true, WorkingDirectory = AppContext.BaseDirectory });
        for (int i = 0; i < 30 && !SingleInstance.IsRunning(); i++) await Task.Delay(200);
        if (SingleInstance.IsRunning())
        {
            Console.WriteLine("Conector iniciado en segundo plano. Ya puedes cerrar esta ventana.");
            await Task.Delay(1200);
            return 0;
        }
        Console.Error.WriteLine("El conector no arrancó. Revisa " + BackgroundLog.Path_);
        if (!Console.IsInputRedirected) Console.ReadLine();
        return 1;
    }

    /// <summary>Manejador de mfa-connector://. Lista blanca estricta: start, stop y login. Nunca ejecuta
    /// nada que venga en la URL (no se usan parámetros).</summary>
    static async Task<int> Protocol(string[] args)
    {
        var m = args.Length > 1
            ? Regex.Match(args[1], @"^mfa-connector://(start|stop|login)/?$", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)
            : Match.Empty;
        if (!m.Success) { Console.Error.WriteLine("Solicitud no válida."); await Task.Delay(2500); return 2; }
        switch (m.Groups[1].Value.ToLowerInvariant())
        {
            case "stop": return Stop();
            case "login":   // sesión caducada o cambio de cuenta: se detiene el conector y se vuelve a pedir el inicio de sesión
                if (SingleInstance.IsRunning())
                {
                    StopSignal.Request();
                    for (int i = 0; i < 50 && SingleInstance.IsRunning(); i++) await Task.Delay(200);
                }
                Secret.Delete();
                return await Launch(true);
            default: return await Launch(false);
        }
    }

    static int Stop()
    {
        if (!SingleInstance.IsRunning()) { Console.WriteLine("El conector no está en ejecución."); return 0; }
        StopSignal.Request();
        Console.WriteLine("Detención solicitada. El conector se cerrará en unos segundos.");
        return 0;
    }

    // ── simulate ──────────────────────────────────────────────────────────────────────────
    static async Task<int> Simulate(string[] opts)
    {
        bool send = opts.Contains("--send"), pause = opts.Contains("--pause");
        var cfg = ConfigStore.Load();
        if (send && cfg is null) { Console.Error.WriteLine("--send requiere haber ejecutado login."); return 2; }

        FlightRow? row = null;
        var tracker = new FlightTracker(new Simulation.Resolver(), Log) { SimVersion = "SIMULATED" };
        tracker.Completed += f =>
        {
            row = FlightRow.From(f, cfg?.UserId ?? Guid.Empty);
            Console.WriteLine(JsonSerializer.Serialize(row, MfaJson.Default.FlightRow));
        };
        var t0 = DateTime.UtcNow.AddHours(-2);
        int n = 0;
        foreach (var s in Simulation.Flight(t0, pause)) { tracker.OnSample(s); n++; }
        Log($"{n} muestras procesadas.");
        if (row is null) { Console.Error.WriteLine("No se generó ningún vuelo."); return 3; }
        if (!send) { Log("Dry-run: no se escribió nada. Usa --send para encolar y sincronizar."); return 0; }

        var client = new SupabaseClient(cfg!);
        var outbox = new Outbox(client, Log);
        outbox.Enqueue(row);
        using var cts = new CancellationTokenSource();
        var sync = outbox.RunAsync(cts.Token);
        for (int i = 0; i < 90 && outbox.Pending > 0; i++) await Task.Delay(1000);
        cts.Cancel(); await sync;
        Log(outbox.Pending == 0 ? $"Cola vacía. Rechazados: {outbox.Rejected}." : $"Quedan {outbox.Pending} en cola (se reintentará con 'run').");
        return 0;
    }

    // ── utilidades de consola ─────────────────────────────────────────────────────────────
    static string Ask(string prompt, string? def)
    {
        Console.Write(def is { Length: > 0 } ? $"{prompt}[{def}] " : prompt);
        string s = (Console.ReadLine() ?? "").Trim();
        return s.Length > 0 ? s : def ?? "";
    }

    static string ReadSecret(string prompt)
    {
        Console.Write(prompt);
        if (Console.IsInputRedirected) return Console.ReadLine() ?? "";
        var sb = new StringBuilder(); ConsoleKeyInfo k;
        while ((k = Console.ReadKey(true)).Key != ConsoleKey.Enter)
        {
            if (k.Key == ConsoleKey.Backspace) { if (sb.Length > 0) sb.Length--; }
            else if (!char.IsControl(k.KeyChar)) sb.Append(k.KeyChar);
        }
        Console.WriteLine();
        return sb.ToString();
    }
}