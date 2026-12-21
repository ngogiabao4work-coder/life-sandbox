using System;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Threading;

[assembly: AssemblyTitle("Life Sandbox")]
[assembly: AssemblyVersion("4.0.0.0")]

class Launcher {
    const string Version = "4.0.0";
    const string Policy = "default-src 'self'; script-src 'self'; img-src 'self' data:; " +
        "style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'";
    static readonly string Host = "127.0.0.1:" + (Environment.GetEnvironmentVariable("LIFE_PORT") ?? "4184");
    static readonly string Address = "http://" + Host + "/";
    static readonly Assembly Resources = Assembly.GetExecutingAssembly();

    static void Open() {
        Console.WriteLine(Address);
        if (Environment.GetEnvironmentVariable("LIFE_NO_OPEN") != "1") {
            Process.Start(new ProcessStartInfo(Address) { UseShellExecute = true });
        }
    }
    static string Mime(string path) {
        switch (Path.GetExtension(path)) {
            case ".js": return "text/javascript";
            case ".css": return "text/css";
            case ".woff2": return "font/woff2";
            case ".ico": return "image/x-icon";
            case ".html": return "text/html";
            default: return "text/plain";
        }
    }
    static void Serve(object state) {
        using (var client = (TcpClient)state) {
            client.ReceiveTimeout = 4000;
            client.SendTimeout = 10000;
            try {
                using (var stream = client.GetStream()) {
                    var header = new StringBuilder();
                    while (header.Length < 16384) {
                        int next = stream.ReadByte();
                        if (next < 0) return;
                        header.Append((char)next);
                        int n = header.Length;
                        if (n >= 4 && header[n-1]=='\n' && header[n-2]=='\r' && header[n-3]=='\n' && header[n-4]=='\r') break;
                    }
                    string[] lines = header.ToString().Split(new string[] {"\r\n"}, StringSplitOptions.None);
                    string[] request = lines[0].Split(' ');
                    if (request.Length != 3 || request[0] != "GET" ||
                        !Array.Exists(lines, line => line.Equals("Host: " + Host, StringComparison.OrdinalIgnoreCase))) return;
                    string path = request[1].Split('?')[0];
                    if (path == "/") path = "/index.html";
                    // Only the build resources are embedded. No filesystem access.
                    using (var body = Resources.GetManifestResourceStream("web" + path)) {
                        string response = "HTTP/1.1 " + (body == null ? "404 Not Found" : "200 OK") +
                            "\r\nConnection: close\r\nCache-Control: no-cache\r\nX-Life-Sandbox: " + Version +
                            "\r\nContent-Security-Policy: " + Policy + "\r\nContent-Type: " + Mime(path) +
                            "\r\nContent-Length: " + (body == null ? 0 : body.Length) + "\r\n\r\n";
                        byte[] bytes = Encoding.ASCII.GetBytes(response);
                        stream.Write(bytes, 0, bytes.Length);
                        if (body != null) body.CopyTo(stream);
                    }
                }
            } catch (IOException) {
                // Browser cancelled navigation or closed an idle connection.
            } catch (SocketException) { }
        }
    }
    static int Main() {
        Console.Title = "Life Sandbox";
        var server = new TcpListener(IPAddress.Loopback, new Uri(Address).Port);
        try {
            server.Start();
        } catch (SocketException) {
            try {
                var request = WebRequest.CreateHttp(Address);
                request.Proxy = null;
                request.AllowAutoRedirect = false;
                request.Timeout = 2000;
                using (var check = request.GetResponse()) {
                    if (check.Headers["X-Life-Sandbox"] == Version) { Open(); return 0; }
                }
            } catch (WebException) { }
            Console.Error.WriteLine("Port in use: " + Host);
            return 1;
        }
        Open();
        Console.WriteLine("Life Sandbox | Ctrl+C de dung sau khi dong trinh duyet.");
        while (true) ThreadPool.QueueUserWorkItem(Serve, server.AcceptTcpClient());
    }
}
