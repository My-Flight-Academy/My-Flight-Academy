using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Text.Json;

namespace Mfa;

/// <summary>
/// Estado del conector legible desde la página. Se alimenta de los mensajes de log que ya emiten
/// MsfsSource, FlightTracker y Outbox (no se modifica el código de SimConnect).
/// Estados: needs_config, needs_login, connecting, sim_disconnected, connected, error.
/// </summary>
public sealed class StatusHub
{
    readonly object _l = new();
    string _sim = "unknown";        // unknown | waiting | connected
    string _flight = "Idle";        // Idle | Airborne | Landed
    string? _fatal, _error;

    public bool Configured { get; set; }
    public string? UserId { get; set; }
    public Func<bool> HasSession { get; set; } = () => false;
    public Func<int> Pending { get; set; } = () => 0;
    public Func<int> Rejected { get; set; } = () => 0;

    /// <summary>Error que no se resuelve solo (p. ej. ejecutable compilado sin SimConnect).</summary>
    public void Fatal(string msg) { lock (_l) _fatal = msg; }

    public void OnLog(string m)
    {
        lock (_l)
        {
            if (m.StartsWith("Esperando a MSFS 2024", StringComparison.Ordinal)
                || m.StartsWith("SimConnect no disponible", StringComparison.Ordinal)
                || m.StartsWith("MSFS se cerró", StringComparison.Ordinal)
                || m.StartsWith("MSFS ya no está", StringComparison.Ordinal))
            { _sim = "waiting"; _error = null; _flight = "Idle"; }
            else if (m.StartsWith("Conectado a ", StringComparison.Ordinal)) { _sim = "connected"; _error = null; }
            else if (m.StartsWith("Falta SimConnect.dll", StringComparison.Ordinal))
                _error = "Falta SimConnect.dll junto al ejecutable: el paquete del conector está incompleto.";
            else if (m.StartsWith("Despegue detectado", StringComparison.Ordinal)) _flight = "Airborne";
            else if (m.StartsWith("Toque de pista detectado", StringComparison.Ordinal)) _flight = "Landed";
            else if (m.StartsWith("Vuelo ", StringComparison.Ordinal)) _flight = "Idle";   // completado, interrumpido, descartado, sincronizado
        }
    }

    public (string State, string Message) Compute()
    {
        bool session = Safe(HasSession, false);
        lock (_l)
        {
            if (_fatal != null) return ("error", _fatal);
            if (!Configured) return ("needs_config", "Falta la configuración del proyecto. Complétala en la ventana del conector.");
            if (!session) return ("needs_login", "Inicia sesión en la ventana del conector (una sola vez).");
            if (_error != null) return ("error", _error);
            return _sim switch
            {
                "connected" => ("connected", "Todo listo: tus vuelos se registrarán solos al terminar."),
                "waiting" => ("sim_disconnected", "Conector activo. Esperando a MSFS 2024."),
                _ => ("connecting", "Conectando…"),
            };
        }
    }

    static T Safe<T>(Func<T> f, T d) { try { return f(); } catch { return d; } }

    public string ToJson()
    {
        var (state, msg) = Compute();
        string sim, flight;
        lock (_l) { sim = _sim; flight = _flight; }
        using var ms = new MemoryStream();
        using (var w = new Utf8JsonWriter(ms))
        {
            w.WriteStartObject();
            w.WriteString("app", "mfa-connector");
            w.WriteString("version", Program.Version);
            w.WriteString("state", state);
            w.WriteString("message", msg);
            w.WriteString("sim", sim);
            w.WriteString("flight", flight);
            w.WriteBoolean("session", Safe(HasSession, false));
            if (UserId is { Length: > 0 }) w.WriteString("userId", UserId); else w.WriteNull("userId");
            w.WriteNumber("pending", Safe(Pending, 0));
            w.WriteNumber("rejected", Safe(Rejected, 0));
            w.WriteEndObject();
        }
        return Encoding.UTF8.GetString(ms.ToArray());
    }
}

/// <summary>
/// Servidor HTTP mínimo SOLO LECTURA en 127.0.0.1. Una única ruta: GET /status.
/// Protecciones: solo loopback, comprobación de Host (anti DNS-rebinding), Origin en lista blanca (CORS),
/// sin cuerpo de petición, sin ningún comando ni escritura, respuestas sin caché.
/// </summary>
public sealed class StatusServer : IDisposable
{
    public const int DefaultPort = 47821;
    readonly TcpListener _listener;
    readonly StatusHub _hub;
    readonly HashSet<string> _origins = new(StringComparer.OrdinalIgnoreCase);
    readonly CancellationTokenSource _cts = new();
    readonly int _port;
    int _active;

    StatusServer(TcpListener l, StatusHub hub, IEnumerable<string> origins, int port)
    {
        _listener = l; _hub = hub; _port = port;
        foreach (var o in origins) if (TryNormalizeOrigin(o, out var n)) _origins.Add(n);
    }

    /// <summary>Arranca el servidor. Si el puerto está ocupado devuelve null (el conector sigue funcionando).</summary>
    public static StatusServer? TryStart(StatusHub hub, IEnumerable<string> origins, Action<string> log, int port = DefaultPort)
    {
        try
        {
            var l = new TcpListener(IPAddress.Loopback, port);
            l.Start(8);
            var s = new StatusServer(l, hub, origins, port);
            _ = s.Loop();
            return s;
        }
        catch (SocketException e)
        {
            log($"No se pudo abrir el servidor de estado local (puerto {port}): {e.SocketErrorCode}. La página no podrá mostrar el estado.");
            return null;
        }
    }

    public void Dispose() { _cts.Cancel(); try { _listener.Stop(); } catch { } }

    async Task Loop()
    {
        var ct = _cts.Token;
        try
        {
            while (!ct.IsCancellationRequested)
            {
                var c = await _listener.AcceptTcpClientAsync(ct);
                if (Interlocked.Increment(ref _active) > 8) { Interlocked.Decrement(ref _active); c.Dispose(); continue; }
                _ = Task.Run(() => Handle(c));
            }
        }
        catch (OperationCanceledException) { }
        catch (ObjectDisposedException) { }
        catch (SocketException) { }
    }

    async Task Handle(TcpClient c)
    {
        try
        {
            using (c)
            {
                using var cts = CancellationTokenSource.CreateLinkedTokenSource(_cts.Token);
                cts.CancelAfter(3000);
                var s = c.GetStream();
                string? head = await ReadHead(s, cts.Token);
                byte[] resp = head is null ? Simple(431, "Request Header Fields Too Large") : Respond(head);
                await s.WriteAsync(resp, cts.Token);
            }
        }
        catch { /* conexión rota o expirada: se ignora */ }
        finally { Interlocked.Decrement(ref _active); }
    }

    static async Task<string?> ReadHead(NetworkStream s, CancellationToken ct)
    {
        var buf = new byte[8192];
        int n = 0;
        while (n < buf.Length)
        {
            int r = await s.ReadAsync(buf.AsMemory(n, buf.Length - n), ct);
            if (r == 0) return null;
            n += r;
            int i = buf.AsSpan(0, n).IndexOf("\r\n\r\n"u8);
            if (i >= 0) return Encoding.Latin1.GetString(buf, 0, i);
        }
        return null;
    }

    byte[] Respond(string head)
    {
        var lines = head.Split("\r\n");
        var parts = lines[0].Split(' ');
        if (parts.Length != 3 || !parts[2].StartsWith("HTTP/1.", StringComparison.Ordinal)) return Simple(400, "Bad Request");
        string method = parts[0], target = parts[1];

        var h = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        for (int i = 1; i < lines.Length && i < 64; i++)
        {
            int k = lines[i].IndexOf(':');
            if (k > 0) h[lines[i][..k].Trim()] = lines[i][(k + 1)..].Trim();
        }

        // Anti DNS-rebinding: solo se acepta Host de loopback con el puerto propio.
        h.TryGetValue("Host", out var host);
        if (host is null || !(host.Equals($"127.0.0.1:{_port}", StringComparison.OrdinalIgnoreCase)
                           || host.Equals($"localhost:{_port}", StringComparison.OrdinalIgnoreCase)))
            return Simple(400, "Bad Request");

        string path = target.Split('?', 2)[0];
        if (path != "/status") return Simple(404, "Not Found");
        if (method is not ("GET" or "OPTIONS")) return Simple(405, "Method Not Allowed", ("Allow", "GET, OPTIONS"));

        var extra = new List<(string, string)>();
        if (h.TryGetValue("Origin", out var origin))
        {
            if (!IsAllowedOrigin(origin, out var norm)) return Simple(403, "Forbidden");
            extra.Add(("Access-Control-Allow-Origin", norm));
            extra.Add(("Vary", "Origin"));
            extra.Add(("Access-Control-Allow-Methods", "GET, OPTIONS"));
            if (h.TryGetValue("Access-Control-Request-Private-Network", out var pn) && pn.Equals("true", StringComparison.OrdinalIgnoreCase))
                extra.Add(("Access-Control-Allow-Private-Network", "true"));
            extra.Add(("Access-Control-Max-Age", "600"));
        }
        if (method == "OPTIONS") return Build(204, "No Content", extra, null);
        return Build(200, "OK", extra, _hub.ToJson());
    }

    bool IsAllowedOrigin(string raw, out string norm)
    {
        if (!TryNormalizeOrigin(raw, out norm)) return false;
        if (_origins.Contains(norm)) return true;
        var u = new Uri(norm);
        return u.Host is "localhost" or "127.0.0.1";   // desarrollo local, cualquier puerto
    }

    /// <summary>Convierte un Origin en esquema://host[:puerto] en minúsculas; rechaza "null", rutas y credenciales.</summary>
    public static bool TryNormalizeOrigin(string raw, out string norm)
    {
        norm = "";
        if (!Uri.TryCreate(raw, UriKind.Absolute, out var u)) return false;
        if (u.Scheme is not ("http" or "https")) return false;
        if (u.PathAndQuery != "/" || u.Fragment.Length > 0 || u.UserInfo.Length > 0) return false;
        norm = u.GetLeftPart(UriPartial.Authority).ToLowerInvariant();
        return true;
    }

    static byte[] Simple(int code, string reason, params (string, string)[] extra) => Build(code, reason, extra, null);

    static byte[] Build(int code, string reason, IEnumerable<(string, string)> hdr, string? body)
    {
        var b = body is null ? Array.Empty<byte>() : Encoding.UTF8.GetBytes(body);
        var sb = new StringBuilder();
        sb.Append("HTTP/1.1 ").Append(code).Append(' ').Append(reason).Append("\r\n");
        foreach (var (k, v) in hdr) sb.Append(k).Append(": ").Append(v).Append("\r\n");
        if (body != null) sb.Append("Content-Type: application/json; charset=utf-8\r\n");
        sb.Append("Content-Length: ").Append(b.Length).Append("\r\n");
        sb.Append("Cache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n");
        var h = Encoding.Latin1.GetBytes(sb.ToString());
        var all = new byte[h.Length + b.Length];
        h.CopyTo(all, 0); b.CopyTo(all, h.Length);
        return all;
    }
}