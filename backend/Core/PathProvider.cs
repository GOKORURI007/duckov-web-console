using System;
using System.IO;
using System.Reflection;
using UnityEngine;

namespace DuckovWebConsole;

public static class PathProvider
{
    public static readonly string PersistentDataPath = Application.persistentDataPath;
    public static readonly string? ModDirectory;
    public static readonly string LogDirectory;

    static PathProvider()
    {
        try
        {
            // 获取当前程序集 (DLL) 的路径
            var assembly = Assembly.GetExecutingAssembly();
            ModDirectory = Path.GetDirectoryName(assembly.Location);
        }
        catch
        {
            ModDirectory = null;
        }
        finally
        {
            LogDirectory = ModDirectory ?? PersistentDataPath;
            var timestamp = DateTime.Now.ToString("HH:mm:ss");
            Debug.Log(
                ModDirectory != null
                    ? $"{VersionInfo.Tag} [{timestamp}] [INFO] {nameof(PathProvider)}.{nameof(PathProvider)} (L?): 成功获取 MOD 路径 {ModDirectory}"
                    : $"{VersionInfo.Tag} [{timestamp}] [ERROR] {nameof(PathProvider)}.{nameof(PathProvider)} (L?): 获取 MOD 路径失败!!!");
        }
    }
}