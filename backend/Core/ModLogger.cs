using System;
using System.IO;
using System.Runtime.CompilerServices;
using UEDebug = UnityEngine.Debug;

namespace DuckovWebConsole;

public static class ModLogger
{
    public static readonly string LogFilePath;
    private static readonly object Lock = new object();

    // 将日志写入文件，通过 Get-Content -Path "ModName.log" -Wait 实时监测日志输出
    static ModLogger()
    {
        LogFilePath = Path.Combine(PathProvider.LogDirectory, $"{VersionInfo.Name}.log");
        Info($"ModLogger init with log path: {LogFilePath}");
        // 管理日志文件轮转
        ManageLogFiles(PathProvider.LogDirectory);
    }

    // 输出调试信息日志。
    public static void Debug(string message,
        [CallerMemberName] string caller = "",
        [CallerFilePath] string file = "",
        [CallerLineNumber] int line = 0)
    {
        var formattedMessage = Format("DEBUG", message, caller, file, line);
        UEDebug.Log(formattedMessage);
        WriteToFile(formattedMessage);
    }

    // 输出普通信息日志。
    public static void Info(string message,
        [CallerMemberName] string caller = "",
        [CallerFilePath] string file = "",
        [CallerLineNumber] int line = 0)
    {
        var formattedMessage = Format("INFO", message, caller, file, line);
        UEDebug.Log(formattedMessage);
        WriteToFile(formattedMessage);
    }

    // 输出警告日志。
    public static void Warn(string message,
        [CallerMemberName] string caller = "",
        [CallerFilePath] string file = "",
        [CallerLineNumber] int line = 0)
    {
        var formattedMessage = Format("WARN", message, caller, file, line);
        UEDebug.LogWarning(formattedMessage);
        WriteToFile(formattedMessage);
    }

    // 输出错误日志。
    public static void Error(string message, Exception? ex = null,
        [CallerMemberName] string caller = "",
        [CallerFilePath] string file = "",
        [CallerLineNumber] int line = 0)
    {
        var formattedMessage = Format("ERROR", message + (ex != null ? $"\n{ex}" : ""),
            caller, file, line);
        UEDebug.LogError(formattedMessage);
        WriteToFile(formattedMessage);
    }

    // 输出启动信息日志。
    public static void Starter([CallerMemberName] string caller = "",
        [CallerFilePath] string file = "",
        string? customClass = null)
    {
        var className = Path.GetFileNameWithoutExtension(file);
        var formattedMessage =
            $"\n------------------------[{customClass ?? className}.{caller}]------------------------";
        UEDebug.LogError(formattedMessage);
        WriteToFile(formattedMessage);
    }

    // 输出原始信息日志。
    public static void Raw(string message)
    {
        UEDebug.Log(message);
        WriteToFile(message);
    }

    // 写入文件的辅助方法
    private static void WriteToFile(string message)
    {
        try
        {
            lock (Lock)
            {
                File.AppendAllText(LogFilePath, message + Environment.NewLine);
            }
        }
        catch (Exception ex)
        {
            // 更安全的错误日志写入方式
            try
            {
                var timestamp = DateTime.Now.ToString("HH:mm:ss");
                var errorLogPath = Path.Combine(PathProvider.LogDirectory, "ModLogger_Error.log");
                var msg = $"[{timestamp}] 写入文件时发生错误：{ex.Message}。待写入的内容：{message}。";
                lock (Lock)
                {
                    File.AppendAllText(errorLogPath, msg + Environment.NewLine);
                }
            }
            catch
            {
                // 如果还是无法写入，则使用最后的备用方案
                UEDebug.LogError($"无法写入任何日志文件: {ex.Message}");
            }
        }
    }

    // 管理日志文件轮转的方法
    private static void ManageLogFiles(string directory)
    {
        try
        {
            // 如果当前日志文件存在，需要进行轮转
            if (!File.Exists(LogFilePath)) return;

            // 从最大的数字开始向前移动文件
            for (var i = 2; i >= 1; i--)
            {
                var oldPath = Path.Combine(directory, $"MoreItemInfo_Prev{i}.log");
                if (!File.Exists(oldPath)) continue;
                var newPath = Path.Combine(directory, $"MoreItemInfo_Prev{i + 1}.log");
                // 如果目标文件已存在，先删除
                if (File.Exists(newPath))
                {
                    File.Delete(newPath);
                }

                File.Move(oldPath, newPath);
            }

            // 将当前日志文件重命名为 Prev1
            var prevPath = Path.Combine(directory, "MoreItemInfo_Prev1.log");
            // 如果目标文件已存在，先删除
            if (File.Exists(prevPath))
            {
                File.Delete(prevPath);
            }

            File.Move(LogFilePath, prevPath);
        }
        catch (Exception ex)
        {
            // 忽略文件操作错误
            Error(ex.Message);
        }
    }

    // 格式化输出文本，包含时间、版本信息。
    private static string Format(string level, string message,
        string caller, string file, int line)
    {
        var timestamp = DateTime.Now.ToString("HH:mm:ss");
        var className = Path.GetFileNameWithoutExtension(file);
        return
            $"[{VersionInfo.Tag}] [{timestamp}] [{level}] {className}.{caller} (L{line}): {message}";
    }
}