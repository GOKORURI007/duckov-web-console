namespace DuckovWebConsole;

public static class MockRes
{
    public static void Init()
    {
        ConsoleServer.RegisterCommand("help", help, description: "开启上帝模式");
        ConsoleServer.RegisterCommand("version", version, description: "获取版本信息");
        ConsoleServer.RegisterCommand("status", status, description: "获取服务器状态");
        ConsoleServer.RegisterCommand("echo", echo, description: "打印消息");
        ConsoleServer.RegisterCommand("calculate", calculate, description: "计算两个数之和");
        ConsoleServer.RegisterCommand("pressure", pressure, description: "压力测试");
        ConsoleServer.RegisterCommand("testui", testui, description: "UI测试命令");
        ConsoleServer.RegisterCommand("testlog", testlog, description: "开始日志测试");
        ConsoleServer.RegisterCommand("stoptest", stoptest, description: "停止日志测试");

        ConsoleServer.PreventDefaultParser = true;
        ConsoleServer.OnBeforeMessage += ProcMockCMD;
    }

    private static object? help()
    {
        Console.WriteLine("Execute help!");
        ConsoleServer.Broadcast("Execute help!");
        return null;
    }

    private static object? version()
    {
        Console.WriteLine("Version 1.0.0");
        ConsoleServer.Broadcast("Version 1.0.0");
        return null;
    }

    private static object? status()
    {
        Console.WriteLine("Server is running");
        ConsoleServer.Broadcast("Server is running");
        return new { status = "running", uptime = "24h" };
    }

    private static bool echo(string message)
    {
        Console.WriteLine($"Echo: {message}");
        ConsoleServer.Broadcast($"Echo: {message}");
        return true;
    }

    private static int calculate(string a, string b)
    {
        var x = int.Parse(a);
        var y = int.Parse(b);
        var result = x + y;
        Console.WriteLine($"Calculate: {x} + {y} = {result}");
        ConsoleServer.Broadcast($"Calculate: {x} + {y} = {result}");
        return result;
    }

    private static int pressure(string? numStr = "200")
    {
        var num = int.Parse(numStr);
        var random = new Random();
        var logLevels = new[] { "DEBUG", "ERROR", "INFO", "WARNING", "CMD" };
        
        for (var i = 0; i < num; i++)
        {
            // 随机选择日志等级
            var randomLevel = logLevels[random.Next(logLevels.Length)];
            // 生成随机内容
            var randomContent = GenerateRandomString(random, 50);
            var logMessage = $"[{randomLevel}] PressureTest[{i}]: {randomContent}";
            ConsoleServer.Broadcast(logMessage);
        }
        
        ConsoleServer.Broadcast($"Pressure test completed. Sent {num} messages.");
        return 0;
    }

    /// <summary>
    /// UI测试命令，添加测试命令和特殊格式的日志
    /// </summary>
    private static void testui()
    {
        // 注册测试命令
        var testCommands = new[] { "god", "apple", "banana" };
        foreach (var testCmd in testCommands)
        {
            ConsoleServer.Broadcast($"Registered command: {testCmd}");
        }

        // 添加超长日志
        for (var i = 0; i < 10; i++)
        {
            var longLog = $"超长日志测试 {i + 1}: {string.Concat(Enumerable.Repeat("这是一段很长的日志内容，", 10))}";
            ConsoleServer.Broadcast(longLog);
        }

        // 添加带换行符的日志
        for (var i = 0; i < 10; i++)
        {
            var multilineLog = $"带换行符的日志 {i + 1}:\n这是第二行内容\n这是第三行内容";
            ConsoleServer.Broadcast(multilineLog);
        }
    }

    private static System.Threading.Timer? _testLogTimer;

    /// <summary>
    /// 开始日志测试，每隔1秒输出一条随机日志
    /// </summary>
    private static void testlog()
    {
        // 如果已经有定时器在运行，先清除
        _testLogTimer?.Dispose();

        var random = new Random();
        var logTypes = new[] { "INFO", "WARNING", "ERROR", "DEBUG" };
        var messages = new[]
        {
            "系统运行正常",
            "检测到异常情况",
            "性能监控数据更新",
            "用户操作记录",
            "网络连接状态良好",
            "数据库查询完成",
            "缓存更新成功",
            "定时任务执行中",
            "内存使用率达到阈值",
            "CPU负载正常"
        };

        // 每隔1秒输出一条随机日志
        _testLogTimer = new System.Threading.Timer(_ =>
        {
            var randomType = logTypes[random.Next(logTypes.Length)];
            var randomMessage = messages[random.Next(messages.Length)];
            ConsoleServer.Broadcast($"[{randomType}] {randomMessage}");
        }, null, 0, 1000);

        ConsoleServer.Broadcast("已启动测试日志输出，每秒输出一条随机日志");
    }

    /// <summary>
    /// 停止日志测试
    /// </summary>
    private static void stoptest()
    {
        if (_testLogTimer != null)
        {
            _testLogTimer.Dispose();
            _testLogTimer = null;
            ConsoleServer.Broadcast("已停止测试日志输出");
        }
        else
        {
            ConsoleServer.Broadcast("没有正在运行的测试日志");
        }
    }
    
    /// <summary>
    /// 生成指定长度的随机字符串
    /// </summary>
    /// <param name="random">随机数生成器</param>
    /// <param name="length">字符串长度</param>
    /// <returns>随机字符串</returns>
    private static string GenerateRandomString(Random random, int length)
    {
        const string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        return new string(Enumerable.Repeat(chars, length)
            .Select(s => s[random.Next(s.Length)]).ToArray());
    }

    private static void ProcMockCMD(string e)
    {
        var parts = e.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        var type = parts.Length > 0 ? parts[0] : "";
        var cmd = parts.Length > 1 ? parts[1] : "";
        var args = parts.Skip(2).ToArray();
        Console.WriteLine($"run cmd:{cmd}");
        ConsoleServer.CmdMap.TryGetValue($"DuckovWebConsole.{cmd}", out var info);
        Console.WriteLine($"cmd info:{info}");
        Console.WriteLine($"args: {args}");
        
        // 处理参数数量不匹配的情况
        object[] invokeArgs;
        var parameters = info?.Callback?.Method.GetParameters();
        if (parameters != null)
        {
            if (args.Length < parameters.Length)
            {
                // 参数不足，补充默认值
                invokeArgs = new object[parameters.Length];
                Array.Copy(args, invokeArgs, args.Length);
                for (int i = args.Length; i < parameters.Length; i++)
                {
                    invokeArgs[i] = parameters[i].DefaultValue;
                }
            }
            else
            {
                invokeArgs = args;
            }
        }
        else
        {
            invokeArgs = args;
        }
        
        var result = info?.Callback?.Method.Invoke(info.Callback.Target, invokeArgs);
        if (result == null) return;
        Console.WriteLine($"result:{result}");
        ConsoleServer.Broadcast($"result:{result}");
    }
}