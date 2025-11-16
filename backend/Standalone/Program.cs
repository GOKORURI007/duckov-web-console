namespace DuckovWebConsole; // 确保命名空间匹配

class Program
{
    private static void Main()
    {
        const int port = 9527;
        ConsoleServer.Start(port);
        ConsoleServer.OnBeforeMessage += (msg) => { Console.WriteLine($"收到消息：{msg}");};
        MockRes.Init();
        Console.WriteLine($"Server started on port {port}");
        Console.WriteLine("Press any key to exit...");
        Console.ReadKey();
    }
}