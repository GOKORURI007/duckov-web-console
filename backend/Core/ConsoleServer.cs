using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using Sirenix.Utilities;
using WebSocketSharp;
using WebSocketSharp.Server;

namespace DuckovWebConsole;

public static class ConsoleServer
{
    public static readonly Queue<string> History = new(1000);
    public static bool PreventDefaultParser = false;
    public static Dictionary<string, CommandInfo> CmdMap = [];
    private static WebSocketServerComponent? _webSocketServer;
    private static HttpServerComponent? _httpServer;

    public static event Action<string> OnBeforeMessage = delegate { };
    public static event Action<string> OnAfterMessage = delegate { };

    public static void Start(int httpPort = 9527, int wsPort = 9528)
    {
        // 读取历史日志
#if !NO_UNITY
        var logFilePath = ModLogger.LogFilePath;
        if (File.Exists(logFilePath))
        {
            var lines = File.ReadAllLines(logFilePath);
            foreach (var line in lines)
            {
                History.Enqueue(line);
            }
        }
#endif

        // 初始化组件
        _httpServer = new HttpServerComponent(httpPort);
        _webSocketServer = new WebSocketServerComponent(wsPort);

        // 启动服务
        _httpServer.Start();
        _webSocketServer.Start();
#if NO_UNITY
        Console.WriteLine($"HTTP server listening on {httpPort}");
        Console.WriteLine($"WS server listening on {wsPort}");
#else
        ModLogger.Info($"HTTP server listening on {httpPort}");
        ModLogger.Info($"WS server listening on {wsPort}");
#endif
    }

    public static void Broadcast(string msg)
    {
        History.Enqueue(msg);
        if (History.Count > 1000) History.Dequeue();

        // 通过 WebSocket 服务器广播消息
        WebSocketServerComponent.Broadcast(msg);
    }

    public static Queue<string> GetHistory()
    {
        return History;
    }

    public static bool RegisterCommand(string name, Delegate callback, string? owner = null, string description = "")
    {
        if (name.Contains('.'))
        {
#if NO_UNITY
            Console.WriteLine($"Register failed. Command name cannot contain '.': {name}");
#else
            ModLogger.Error($"Register failed. Command name cannot contain '.': {name}");
#endif
            return false;
        }

        // 获取调用方的命名空间
        var stackTrace = new StackTrace();
        var callingMethod = stackTrace.GetFrame(1)?.GetMethod();
        var callingNamespace = callingMethod?.DeclaringType?.Namespace ?? "";

        // 构造键名：Namespace.Name
        var key = string.IsNullOrEmpty(callingNamespace)
            ? owner != null ? $"{owner}.{name}" : name
            : $"{owner ?? callingNamespace.Split(".").First()}.{name}";

        CmdMap[key] = new CommandInfo
        {
            Name = name,
            Owner = owner ?? callingNamespace.Split(".").First(),
            Description = description,
            Callback = callback
        };
        return true;
    }

    // 添加公共的事件触发方法
    public static void InvokeOnBeforeMessage(string data)
    {
        OnBeforeMessage.Invoke(data);
    }

    public static void InvokeOnAfterMessage(string data)
    {
        OnAfterMessage.Invoke(data);
    }
}

public class WebSocketServerComponent(int port, string path = "/ws")
{
    private WebSocketServer? _server;
    private static readonly List<LogWebSocketBehavior> Clients = [];


    public void Start()
    {
        _server = new WebSocketServer($"ws://0.0.0.0:{port}");
        _server.AddWebSocketService<LogWebSocketBehavior>(path);
        _server.Start();
    }

    public static void Broadcast(string msg)
    {
        LogWebSocketBehavior.BroadcastMessage(msg);
    }

    private class LogWebSocketBehavior : WebSocketBehavior
    {
        public LogWebSocketBehavior()
        {
            OriginValidator = val => true;
        }
        
        protected override void OnOpen()
        {
            Clients.Add(this);
            // 发送历史日志
            // foreach (var line in ConsoleServer.History)
            // {
            //     Send(line);
            // }
        }

        protected override void OnMessage(MessageEventArgs e)
        {
            Console.WriteLine($"Received message: {e.Data}");
            Send($"Received message: {e.Data}");
            ConsoleServer.InvokeOnBeforeMessage(e.Data);
            try
            {
                if (!ConsoleServer.PreventDefaultParser) throw new Exception("PreventDefaultParser");
                // 改为按空格分隔的解析方式
                var parts = e.Data.Split(' ', StringSplitOptions.RemoveEmptyEntries);
                var type = parts.Length > 0 ? parts[0] : "";
                var cmd = parts.Length > 1 ? parts[1] : "";
                var parameters = parts.Skip(2).ToList(); // 第三个及之后的参数存到列表里
                switch (cmd)
                {
                    case "broadcast":
                        var msg = parameters[0];
                        Send(msg);
                        Console.WriteLine($"Broadcast msg: {msg}");
                        Send("ok");
                        break;
                    case "pressure_test":
                        // 设置默认值
                        const int messageCount = 100;
                        const int messageSize = 50;

                        // 无缝发送大量随机消息进行压力测试
                        var random = new Random();
                        for (var i = 0; i < messageCount; i++)
                        {
                            // 生成随机消息内容
                            var randomString = GenerateRandomString(random, messageSize);
                            var message = $"PressureTest[{i}]: {randomString}";
                            Send(message);
                        }

                        Send($"Pressure test completed. Sent {messageCount} messages.");
                        break;
                    case "query":
                        var tail = parameters[0];
                        var lines = ConsoleServer.History.TakeLast(int.Parse(tail));
                        Send("response");
                        break;
                    default:
                        // 处理未知命令
                        Send("Unknown command");
                        break;
                }
            }
            catch (Exception ex)
            {
                Send($"invalid json {ex.Message}");
            }

            ConsoleServer.InvokeOnAfterMessage(e.Data);
        }

        // 在 WebSocketServerComponent 类中添加辅助方法
        private static string GenerateRandomString(Random random, int length)
        {
            const string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
            return new string(Enumerable.Repeat(chars, length)
                .Select(s => s[random.Next(s.Length)]).ToArray());
        }

        protected override void OnClose(CloseEventArgs e)
        {
            Clients.Remove(this);
        }

        public static void BroadcastMessage(string message)
        {
            foreach (var client in Clients.ToArray())
            {
                try
                {
                    client.Send(message);
                }
                catch
                {
                    // 客户端已断开连接
#if NO_UNITY
                    Console.WriteLine($"{client.ID} disconnected!");
#else
                    ModLogger.Warn($"{client.ID} disconnected!");
#endif
                }
            }
        }
    }
}

public class HttpServerComponent(int port)
{
    private HttpServer? _server;

    public void Start()
    {
        _server = new HttpServer(port);
        _server.OnGet += HandleGetRequest;
        _server.OnPost += HandlePostRequest;
        _server.Start();
    }

    private static void HandleGetRequest(object? sender, HttpRequestEventArgs e)
    {
        var req = e.Request;
        var res = e.Response;

        // 添加 CORS 头部
        res.Headers["Access-Control-Allow-Origin"] = "*";
        res.Headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
        res.Headers["Access-Control-Allow-Headers"] = "Content-Type";

        // 在 HandleGetRequest 方法开头添加对 OPTIONS 请求的处理
        if (req.HttpMethod == "OPTIONS")
        {
            res.StatusCode = 200;
            res.Close();
            return;
        }

        var path = req.Url.AbsolutePath;
        path = path == "/" ? "/index.html" : path;

        if (path.Contains('.'))
        {
            var ext = Path.GetExtension(path);
            var mime = ext switch
            {
                ".css" => "text/css",
                ".js" => "application/javascript",
                _ => "text/html"
            };

            var resource = $"DuckovWebConsole.{path.Replace("/", ".").Trim('.')}";
            var content = ReadResource(resource);
            if (content == null)
            {
                res.StatusCode = 404;
                res.Close();
                return;
            }

            var buf = Encoding.UTF8.GetBytes(content);
            res.ContentType = mime;
            res.ContentLength64 = buf.Length;
            res.Close(buf, true);
        }
        else
        {
            switch (req.Url.AbsolutePath)
            {
                case "/api/get-available-cmd":
                {
                    Console.WriteLine("trigger get-available-cmd");
                    var cmdList = ConsoleServer.CmdMap.Values.ToList();
                    var json = "[" + string.Join(",", cmdList) + "]";
                    Console.WriteLine($"back {json}");
                    var buf = Encoding.UTF8.GetBytes(json);
                    res.ContentType = "application/json";
                    res.ContentLength64 = buf.Length;
                    res.Close(buf, true);
                    break;
                }
                case "/api/get-log-history":
                {
                    Console.WriteLine("trigger get-log-history");
                    var lines = File.ReadAllLines(@"D:\MyProjects\DuckovWebConsole\backend\TestLogShort.log");
                    var logEntries = new List<string>();
                    var currentEntry = new StringBuilder();

                    foreach (var line in lines)
                    {
                        // 如果为空行或仅包含空格
                        if (string.IsNullOrWhiteSpace(line))
                        {
                            // 为前条日志添加一个换行符
                            if (currentEntry.Length > 0)
                            {
                                logEntries.Add(currentEntry.ToString());
                                currentEntry.Clear();
                            }
                        }
                        // 如果由空字符开头
                        else if (char.IsWhiteSpace(line[0]) && currentEntry.Length > 0)
                        {
                            // 当前行合并到前条日志，并在两条日志之间添加一个换行符
                            currentEntry.Append('\n').Append(line);
                        }
                        // 普通日志行
                        else
                        {
                            // 如果当前有未完成的条目，先保存
                            if (currentEntry.Length > 0)
                            {
                                logEntries.Add(currentEntry.ToString());
                            }

                            currentEntry.Clear();
                            currentEntry.Append(line);
                        }
                    }

                    // 处理最后一条日志
                    if (currentEntry.Length > 0)
                    {
                        logEntries.Add(currentEntry.ToString());
                    }

                    // 序列化为JSON数组
                    var json = JsonConvert.SerializeObject(logEntries);
                    var buf = Encoding.UTF8.GetBytes(json);
                    res.ContentType = "application/json";
                    res.ContentLength64 = buf.Length;
                    res.Close(buf, true);
                    break;
                }
                default:
                    res.StatusCode = 404;
                    res.Close();
                    break;
            }
        }
    }

    private static void HandlePostRequest(object? sender, HttpRequestEventArgs e)
    {
        var req = e.Request;
        var res = e.Response;

        switch (req.Url.AbsolutePath)
        {
            // 处理 API 请求
            case "/api/get-available-cmd":
            {
                using var reader = new StreamReader(req.InputStream, Encoding.UTF8);
                var requestBody = reader.ReadToEnd();

                try
                {
                    var json = JObject.Parse(requestBody);
                    var txt = json["text"]?.Value<string>() ?? "";
                    if (!txt.IsNullOrEmpty())
                    {
                        ConsoleServer.Broadcast(txt);
                        var response = Encoding.UTF8.GetBytes("ok");
                        res.ContentType = "text/plain";
                        res.ContentLength64 = response.Length;
                        res.Close(response, true);
                    }
                    else
                    {
                        res.StatusCode = 400;
                        var response = Encoding.UTF8.GetBytes("missing text field");
                        res.ContentType = "text/plain";
                        res.ContentLength64 = response.Length;
                        res.Close(response, true);
                    }
                }
                catch
                {
                    res.StatusCode = 400;
                    var response = Encoding.UTF8.GetBytes("invalid json");
                    res.ContentType = "text/plain";
                    res.ContentLength64 = response.Length;
                    res.Close(response, true);
                }

                break;
            }
            case "/api/query":
            {
                var tail = 50; // 默认获取 50 条记录
                var tailParam = req.QueryString["tail"];
                if (!string.IsNullOrEmpty(tailParam) && int.TryParse(tailParam, out var parsedTail))
                {
                    tail = parsedTail;
                }

                var lines = ConsoleServer.History.TakeLast(tail);
                // var json = JsonSerializer.Serialize(lines);
                // var response = Encoding.UTF8.GetBytes(json);
                // res.ContentType = "application/json";
                // res.ContentLength64 = response.Length;
                // res.Close(response, true);
                break;
            }
            default:
                res.StatusCode = 404;
                res.Close();
                break;
        }
    }

    private static string? ReadResource(string name)
    {
        var asm = typeof(ConsoleServer).Assembly;
        using var s = asm.GetManifestResourceStream(name);
        if (s == null) return null;
        using var r = new StreamReader(s);
        return r.ReadToEnd();
    }
}

public class CommandInfo
{
    public string? Name;
    public string? Owner;
    public string Description = "";
    public Delegate? Callback;

    public override string ToString()
    {
        var obj = new
        {
            Name = Name,
            Owner = Owner,
            Description = Description,
            Func = Callback?.Method.Name
        };
        return JsonConvert.SerializeObject(obj);
    }
}