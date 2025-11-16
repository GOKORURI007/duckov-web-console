using UnityEngine;

namespace DuckovWebConsole;

public class ModBehaviour : Duckov.Modding.ModBehaviour
{
    public string version = VersionInfo.Version;

    private void Awake()
    {
        ModLogger.Info($"{GetType().Namespace} Awake!");
        // 1. 启动服务器
        ConsoleServer.Start();

        // 2. 把 Unity 日志接进来
        Application.logMessageReceived += (cond, stack, type) =>
            ConsoleServer.Broadcast($"[{type}] {cond}\n{stack}");

        // 3. 注册命令回调
        ConsoleServer.RegisterCommand("god", () =>
        {
            ConsoleServer.Broadcast("开启上帝模式");
            return null;
        }, description: "开启上帝模式");
        ModLogger.Info($"{GetType().Namespace} Awake Finish!");
    }
}