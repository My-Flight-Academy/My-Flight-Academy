using System.Runtime.Versioning;
using System.Text;
using System.Text.Json;
using Microsoft.Win32;

namespace Mfa;

/// <summary>
/// Configuración PÚBLICA del proyecto (URL y clave anon) y orígenes permitidos para el servidor de estado.
/// Archivo opcional "mfa-public.json" junto al ejecutable (lo genera connector\publicar.ps1 a partir de js\config.js).
/// No contiene secretos: se rechazan claves secretas y service_role.
/// </summary>
public sealed record PublicConfig(string Url, string AnonKey, string[] Origins)
{
    public static string? Problem { get; private set; }

    public static PublicConfig? Load()
    {
        Problem = null;
        foreach (var dir in new[] { AppContext.BaseDirectory, Paths.Home })
        {
            string f = Path.Combine(dir, "mfa-public.json");
            if (!File.Exists(f)) continue;
            try
            {
                using var d = JsonDocument.Parse(File.ReadAllText(f, Encoding.UTF8), new JsonDocumentOptions { CommentHandling = JsonCommentHandling.Skip });
                var r = d.RootElement;
                string url = r.TryGetProperty("url", out var u) ? (u.GetString() ?? "").Trim() : "";
                string key = r.TryGetProperty("anonKey", out var k) ? (k.GetString() ?? "").Trim() : "";
                var origins = new List<string>();
                if (r.TryGetProperty("origins", out var o) && o.ValueKind == JsonValueKind.Array)
                    foreach (var e in o.EnumerateArray()) if (e.GetString() is { Length: > 0 } s) origins.Add(s);

                if (!Uri.TryCreate(url, UriKind.Absolute, out var uri) || (uri.Scheme != "https" && !uri.IsLoopback)) { Problem = "url no válida (debe ser https://...)."; return null; }
                if (key.Length == 0) { Problem = "falta anonKey."; return null; }
                if (LooksSecret(key)) { Problem = "anonKey parece una clave secreta. Usa solo la clave pública (anon/publishable)."; return null; }
                return new PublicConfig(url.TrimEnd('/'), key, origins.ToArray());
            }
            catch (Exception e) when (e is JsonException or IOException or InvalidOperationException) { Problem = "no se pudo leer: " + e.Message; return null; }
        }
        return null;
    }

    static bool LooksSecret(string key)
    {
        if (key.StartsWith("sb_secret_", StringComparison.Ordinal)) return true;
        var p = key.Split('.');
        if (p.Length != 3) return false;
        try
        {
            string b = p[1].Replace('-', '+').Replace('_', '/');
            b = b.PadRight(b.Length + (4 - b.Length % 4) % 4, '=');
            using var d = JsonDocument.Parse(Convert.FromBase64String(b));
            return d.RootElement.TryGetProperty("role", out var role) && role.GetString() == "service_role";
        }
        catch { return false; }
    }
}

/// <summary>Una sola instancia del conector por usuario de Windows (bloqueo exclusivo de archivo).</summary>
public static class SingleInstance
{
    static string LockFile => Path.Combine(Paths.Home, "connector.lock");

    /// <summary>Devuelve un objeto que mantiene el bloqueo mientras viva, o null si ya hay otra instancia.</summary>
    public static IDisposable? TryAcquire()
    {
        try { return new FileStream(LockFile, FileMode.OpenOrCreate, FileAccess.ReadWrite, FileShare.None, 1); }
        catch (IOException) { return null; }
        catch (UnauthorizedAccessException) { return null; }
    }

    public static bool IsRunning()
    {
        if (!File.Exists(LockFile)) return false;
        try { using var f = new FileStream(LockFile, FileMode.Open, FileAccess.ReadWrite, FileShare.None, 1); return false; }
        catch (FileNotFoundException) { return false; }
        catch (IOException) { return true; }
        catch (UnauthorizedAccessException) { return true; }
    }
}

/// <summary>
/// Petición de detención por archivo (stop.flag). La página no puede enviar órdenes al servidor de estado:
/// "Detener" abre mfa-connector://stop, y ese proceso solo escribe este archivo.
/// </summary>
public static class StopSignal
{
    static string Flag => Path.Combine(Paths.Home, "stop.flag");
    public static void Request() { Directory.CreateDirectory(Paths.Home); File.WriteAllText(Flag, DateTime.UtcNow.ToString("O")); }
    static void Clear() { try { File.Delete(Flag); } catch { } }

    public static void Watch(CancellationTokenSource cts, Action<string> log, int pollMs = 2000)
    {
        Clear();   // una petición antigua no debe detener un arranque nuevo
        _ = Task.Run(async () =>
        {
            while (!cts.IsCancellationRequested)
            {
                try { await Task.Delay(pollMs, cts.Token); } catch (OperationCanceledException) { return; }
                if (File.Exists(Flag)) { Clear(); log("Detención solicitada desde la página."); cts.Cancel(); return; }
            }
        });
    }
}

/// <summary>Con --background no hay consola visible: todo el registro va a connector.log.</summary>
public static class BackgroundLog
{
    public static string Path_ => Path.Combine(Paths.Home, "connector.log");

    public static void Enable()
    {
        try
        {
            Directory.CreateDirectory(Paths.Home);
            try { var fi = new FileInfo(Path_); if (fi.Exists && fi.Length > 512 * 1024) File.Move(Path_, Path_ + ".old", true); } catch { }
            var w = new StreamWriter(new FileStream(Path_, FileMode.Append, FileAccess.Write, FileShare.ReadWrite), new UTF8Encoding(false)) { AutoFlush = true };
            Console.SetOut(w); Console.SetError(w);
        }
        catch { /* sin registro en archivo: el conector sigue funcionando */ }
    }
}

/// <summary>install / uninstall: copia el conector a %LOCALAPPDATA%\MyFlightAcademy\app y registra mfa-connector://
/// en HKCU (no requiere permisos de administrador). El manejador solo acepta start, stop y login.</summary>
public static class Installer
{
    public const string Scheme = "mfa-connector";
    const string Key = @"Software\Classes\mfa-connector";
    public static string AppDir => Path.Combine(Paths.Home, "app");

    public static int Install()
    {
        if (!OperatingSystem.IsWindows()) { Console.Error.WriteLine("La instalación del protocolo solo está disponible en Windows."); return 2; }
        if (SingleInstance.IsRunning()) { Console.Error.WriteLine("El conector está en ejecución. Deténlo desde la página (botón Detener) y vuelve a ejecutar la instalación."); return 2; }

        string src = Path.GetFullPath(AppContext.BaseDirectory), dst = Path.GetFullPath(AppDir);
        if (!string.Equals(Path.TrimEndingDirectorySeparator(src), Path.TrimEndingDirectorySeparator(dst), StringComparison.OrdinalIgnoreCase))
        {
            Console.WriteLine($"Copiando el conector a {dst} ...");
            CopyDir(src, dst);
        }
        string exe = Path.Combine(dst, "MfaConnector.exe");
        if (!File.Exists(exe)) { Console.Error.WriteLine("No se encontró MfaConnector.exe en " + dst); return 2; }

        Register(exe);
        Console.WriteLine();
        Console.WriteLine("Instalación completada.");
        Console.WriteLine($"  Programa : {dst}");
        Console.WriteLine($"  Protocolo: {Scheme}:// registrado para tu usuario de Windows.");
        Console.WriteLine();
        Console.WriteLine("Siguiente paso: abre My Flight Academy > Conectar MSFS 2024 y pulsa \"Conectar MSFS 2024\".");
        Console.WriteLine("La primera vez te pedirá tu correo y contraseña en una ventana; después ya no hace falta.");
        return 0;
    }

    public static int Uninstall()
    {
        if (!OperatingSystem.IsWindows()) { Console.Error.WriteLine("Solo disponible en Windows."); return 2; }
        Unregister();
        Console.WriteLine("Protocolo mfa-connector:// eliminado. Puedes borrar la carpeta " + AppDir + " si ya no la necesitas.");
        return 0;
    }

    /// <summary>Ruta registrada del manejador, o null (para el comando status).</summary>
    public static string? RegisteredCommand()
    {
        if (!OperatingSystem.IsWindows()) return null;
        return Read();
    }

    [SupportedOSPlatform("windows")]
    static string? Read()
    {
        using var k = Registry.CurrentUser.OpenSubKey(Key + @"\shell\open\command");
        return k?.GetValue("") as string;
    }

    [SupportedOSPlatform("windows")]
    static void Register(string exe)
    {
        using var k = Registry.CurrentUser.CreateSubKey(Key);
        k.SetValue("", "URL:My Flight Academy Connector");
        k.SetValue("URL Protocol", "");
        using (var ic = k.CreateSubKey("DefaultIcon")) ic.SetValue("", $"\"{exe}\",0");
        using (var cmd = k.CreateSubKey(@"shell\open\command")) cmd.SetValue("", $"\"{exe}\" protocol \"%1\"");
    }

    [SupportedOSPlatform("windows")]
    static void Unregister() => Registry.CurrentUser.DeleteSubKeyTree(Key, false);

    static void CopyDir(string src, string dst)
    {
        Directory.CreateDirectory(dst);
        foreach (var f in Directory.GetFiles(src)) File.Copy(f, Path.Combine(dst, Path.GetFileName(f)), true);
        foreach (var d in Directory.GetDirectories(src)) CopyDir(d, Path.Combine(dst, Path.GetFileName(d)));
    }
}