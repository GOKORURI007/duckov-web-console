using System;
using System.Collections.Concurrent;
using System.Linq;
using System.Reflection;
using UEDebug = UnityEngine.Debug;

// 替换为你的 mod 命名空间, 防止多个同名 ConsoleServerAPI 冲突
namespace ReplaceThisWithYourModNameSpace;

/// <summary>
/// ConsoleServer 安全接口封装类 - 提供不抛异常的静态接口
/// ConsoleServer Safe API Wrapper Class - Provides non-throwing static interfaces
/// </summary>
public static class ConsoleServerAPIv1
{
    private static readonly int? ApiVersion;
    private static readonly string Tag = $"ConsoleServerAPIv{ApiVersion}";

    private static Type? _modBehaviourType;
    private static Type? _consoleServerType;
    private static bool _isInitialized;
    private static bool _versionChecked;
    private static bool _isVersionCompatible;

    // 通过委托调用静态方法，提升性能表现
    private static Action<string>? _sendDelegate;
    private static Action<Action<string>>? _addOnBeforeMessageDelegate;
    private static Action<Action<string>>? _removeOnBeforeMessageDelegate;
    private static Action<Action<string>>? _addOnAfterMessageDelegate;
    private static Action<Action<string>>? _removeOnAfterMessageDelegate;

    static ConsoleServerAPIv1()
    {
        // 获取当前类名并提取版本号，转换为整数
        var versionStr = nameof(ConsoleServerAPIv1).Split('V').Last();
        ApiVersion = int.TryParse(versionStr, out var version) ? version : 0;
    }

    private static bool Initialize()
    {
        try
        {
            if (_isInitialized)
            {
                return true;
            }

            // 获取 ModBehaviour 类型
            // Get ModBehaviour type
            var success = ReflectionHelper.FindType("DuckovWebConsole.ModBehaviour", "DuckovWebConsole",
                out _modBehaviourType);
            if (!success)
            {
                UEDebug.LogWarning($"[{Tag}] DuckovWebConsole.ModBehaviour 类型未找到，DuckovWebConsole 可能未加载");
                return false;
            }

            // 获取 ConsoleServer 类型
            // Get ConsoleServer type
            success = ReflectionHelper.FindType("DuckovWebConsole.ConsoleServer", "DuckovWebConsole",
                out _consoleServerType);
            if (!success)
            {
                UEDebug.LogWarning($"[{Tag}] DuckovWebConsole.ConsoleServer 类型未找到");
                return false;
            }

            // 检查版本兼容性
            // Check version compatibility
            if (!CheckVersionCompatibility())
            {
                UEDebug.LogWarning($"[{Tag}] DuckovWebConsole version mismatch!!!");
                return false;
            }

            // 检查必要的静态方法是否存在
            // Check if necessary static methods exist
            string[] requiredMethods =
            [
                "Send",
                "GetHistory"
            ];

            foreach (var methodName in requiredMethods)
            {
                var method = _consoleServerType?.GetMethod(methodName, BindingFlags.Public | BindingFlags.Static);
                if (method != null) continue;
                UEDebug.LogError($"[{Tag}] 必要方法 {methodName} 未找到");
                return false;
            }

            // 检查必要的hook事件是否存在
            // Check if necessary hook event exist
            string[] requiredEvents =
            [
                "OnBeforeMessage",
                "OnAfterMessage"
            ];

            foreach (var eventName in requiredEvents)
            {
                var ev = _consoleServerType?.GetEvent(eventName, BindingFlags.Public | BindingFlags.Static);
                if (ev != null) continue;
                UEDebug.LogError($"[{Tag}] 必要事件 {eventName} 未找到");
                return false;
            }

            _isInitialized = true;
            UEDebug.Log($"[{Tag}] 初始化成功");
            return true;
        }
        catch (Exception ex)
        {
            UEDebug.LogError($"[{Tag}] 初始化失败: {ex.Message}");
            return false;
        }
    }

    /// <summary>
    /// 检查版本兼容性
    /// Check version compatibility
    /// </summary>
    private static bool CheckVersionCompatibility()
    {
        if (_versionChecked) return _isVersionCompatible;

        try
        {
            // 尝试获取 DuckovWebConsole 的版本号
            // Try to get DuckovWebConsole version number
            var success = ReflectionHelper.GetFieldValue<string>(_modBehaviourType, "version", out var modVersion);
            if (success && modVersion != null)
            {
                _isVersionCompatible = int.Parse(modVersion.Split('.').First()) == ApiVersion;

                if (!_isVersionCompatible)
                {
                    UEDebug.LogError($"[{Tag}] 版本不匹配！API 版本: {ApiVersion}, DuckovWebConsole 版本: {modVersion}");
                    return false;
                }

                UEDebug.Log($"[{Tag}] 版本检查通过！DuckovWebConsole 版本: {modVersion}");
            }
            else
            {
                // 如果找不到版本字段，发出警告但继续运行（向后兼容）
                // If version field not found, warn but continue (backward compatibility)
                UEDebug.LogWarning($"[{Tag}] 未找到版本信息字段，跳过版本检查");
                _isVersionCompatible = true;
            }

            _versionChecked = true;
            return true;
        }
        catch (Exception e)
        {
            UEDebug.LogError($"[{Tag}] 版本检查失败: {e.Message}");
            _isVersionCompatible = false;
            _versionChecked = true;
            return false;
        }
    }

    /// <summary>
    /// 发送消息到 WebSocket
    /// </summary>
    public static bool Send(string msg)
    {
        if (!Initialize()) return false;

        try
        {
            // 缓存委托
            if (_sendDelegate == null && _consoleServerType != null)
            {
                var method = _consoleServerType.GetMethod("Send",
                    BindingFlags.Public | BindingFlags.Static);
                if (method != null)
                {
                    _sendDelegate = (Action<string>)Delegate.CreateDelegate(
                        typeof(Action<string>), method);
                }
            }

            // 通过委托调用
            _sendDelegate?.Invoke(msg);
            return true;
        }
        catch (Exception ex)
        {
            UEDebug.LogError($"[{Tag}] WebSocket 广播发送消息失败: {ex.Message}");
            return false;
        }
    }

    /// <summary>
    /// 添加 WebSocket 消息处理前的回调函数
    /// </summary>
    public static bool AddOnBeforeMessage(Action<string> callback)
    {
        if (!Initialize()) return false;

        try
        {
            // 缓存委托
            if (_addOnBeforeMessageDelegate == null && _consoleServerType != null)
            {
                var ev = _consoleServerType.GetEvent("OnBeforeMessage",
                    BindingFlags.Public | BindingFlags.Static);
                if (ev != null)
                {
                    var addMethod = ev.GetAddMethod();
                    _addOnBeforeMessageDelegate = (Action<Action<string>>)Delegate.CreateDelegate(
                        typeof(Action<Action<string>>), addMethod);
                }
            }

            _addOnBeforeMessageDelegate?.Invoke(callback);
            return true;
        }
        catch (Exception ex)
        {
            UEDebug.LogError($"[{Tag}] 添加 OnBeforeMessage 回调失败: {ex.Message}");
            return false;
        }
    }

    /// <summary>
    /// 移除 WebSocket 消息处理前的回调函数
    /// </summary>
    public static bool RemoveOnBeforeMessage(Action<string> callback)
    {
        if (!Initialize()) return false;

        try
        {
            // 缓存委托
            if (_removeOnBeforeMessageDelegate == null && _consoleServerType != null)
            {
                var ev = _consoleServerType.GetEvent("OnBeforeMessage",
                    BindingFlags.Public | BindingFlags.Static);
                if (ev != null)
                {
                    var removeMethod = ev.GetRemoveMethod();
                    _removeOnBeforeMessageDelegate = (Action<Action<string>>)Delegate.CreateDelegate(
                        typeof(Action<Action<string>>), removeMethod);
                }
            }

            _removeOnBeforeMessageDelegate?.Invoke(callback);
            return true;
        }
        catch (Exception ex)
        {
            UEDebug.LogError($"[{Tag}] 移除 OnBeforeMessage 回调失败: {ex.Message}");
            return false;
        }
    }

    /// <summary>
    /// 添加 WebSocket 消息处理后的回调函数
    /// </summary>
    public static bool AddOnAfterMessage(Action<string> callback)
    {
        if (!Initialize()) return false;

        try
        {
            // 缓存委托
            if (_addOnAfterMessageDelegate == null && _consoleServerType != null)
            {
                var ev = _consoleServerType.GetEvent("OnAfterMessage",
                    BindingFlags.Public | BindingFlags.Static);
                if (ev != null)
                {
                    var addMethod = ev.GetAddMethod();
                    _addOnAfterMessageDelegate = (Action<Action<string>>)Delegate.CreateDelegate(
                        typeof(Action<Action<string>>), addMethod);
                }
            }

            _addOnAfterMessageDelegate?.Invoke(callback);
            return true;
        }
        catch (Exception ex)
        {
            UEDebug.LogError($"[{Tag}] 添加 OnAfterMessage 回调失败: {ex.Message}");
            return false;
        }
    }

    /// <summary>
    /// 移除 WebSocket 消息处理后的回调函数
    /// </summary>
    public static bool RemoveOnAfterMessage(Action<string> callback)
    {
        if (!Initialize()) return false;

        try
        {
            // 缓存委托
            if (_removeOnAfterMessageDelegate == null && _consoleServerType != null)
            {
                var ev = _consoleServerType.GetEvent("OnAfterMessage",
                    BindingFlags.Public | BindingFlags.Static);
                if (ev != null)
                {
                    var removeMethod = ev.GetRemoveMethod();
                    _removeOnAfterMessageDelegate = (Action<Action<string>>)Delegate.CreateDelegate(
                        typeof(Action<Action<string>>), removeMethod);
                }
            }

            _removeOnAfterMessageDelegate?.Invoke(callback);
            return true;
        }
        catch (Exception ex)
        {
            UEDebug.LogError($"[{Tag}] 移除 OnAfterMessage 回调失败: {ex.Message}");
            return false;
        }
    }
}

internal static class ReflectionHelper
{
    // 缓存区（线程安全）
    private static readonly ConcurrentDictionary<(Type, string), FieldInfo?> FieldCache = new();
    private static readonly ConcurrentDictionary<(Type, string), MethodInfo?> MethodCache = new();
    private static readonly ConcurrentDictionary<string, Type?> TypeCache = new();


    /// <summary>
    /// 获取字段值（自动缓存 FieldInfo）
    /// </summary>
    public static bool GetFieldValue<T>(object? obj, string fieldName, out T? outValue)
    {
        outValue = default;

        if (obj == null)
        {
            UEDebug.LogError($"GetFieldValue<{typeof(T).Name}> 失败：obj 为 null");
            return false;
        }

        var type = obj.GetType();
        var field = FieldCache.GetOrAdd((type, fieldName),
            key => key.Item1.GetField(key.Item2,
                BindingFlags.Instance | BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic));

        if (field == null)
        {
            UEDebug.LogError($"在 {type.Name} 中找不到字段 {fieldName}");
            return false;
        }

        var value = field.GetValue(obj);
        outValue = value is T t ? t : default;
        return true;
    }

    /// <summary>
    /// 设置字段值（自动缓存 FieldInfo）
    /// </summary>
    public static bool SetFieldValue<T>(object? obj, string fieldName, T value, out bool success)
    {
        success = false;

        if (obj == null)
        {
            UEDebug.LogError($"SetFieldValue 失败：obj 为 null");
            return false;
        }

        var type = obj.GetType();
        var field = FieldCache.GetOrAdd((type, fieldName),
            key => key.Item1.GetField(key.Item2,
                BindingFlags.Instance | BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic));

        if (field == null)
        {
            UEDebug.LogError($"在 {type.Name} 中找不到字段 {fieldName}");
            return false;
        }

        field.SetValue(obj, value);
        success = true;
        return true;
    }


    /// <summary>
    /// 调用方法（自动缓存 MethodInfo）
    /// </summary>
    public static bool CallMethod<TOut>(Type? type, string methodName, object?[] args, out TOut? outValue)
    {
        outValue = default;

        if (type == null)
        {
            UEDebug.LogError($"CallMethodWithOut<{typeof(TOut).Name}> 失败：type 为 null");
            return false;
        }

        var method = MethodCache.GetOrAdd((type, methodName),
            key => key.Item1.GetMethod(key.Item2,
                BindingFlags.Instance | BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic));

        if (method == null)
        {
            UEDebug.LogError($"在 {type.Name} 中找不到方法 {methodName}");
            return false;
        }

        var result = method.Invoke(null, args);

        // out 参数会被写回 args 数组中
        if (args.Length > 1 && args[1] is TOut t)
            outValue = t;

        return result is true;
    }

    /// <summary>
    /// 获取程序集中的类型（自动缓存 TypeInfo）
    /// </summary>
    public static bool FindType(string typeName, string? assemblyPartialName, out Type? type)
    {
        type = null;
        try
        {
            type = TypeCache.GetOrAdd(typeName, name =>
            {
                try
                {
                    // 遍历所有加载的程序集
                    foreach (var assembly in AppDomain.CurrentDomain.GetAssemblies())
                    {
                        if (assemblyPartialName != null && !assembly.FullName.Contains(assemblyPartialName)) continue;
                        var t = assembly.GetType(name);
                        if (t == null) continue;
                        return t;
                    }
                }
                catch (Exception)
                {
                    // 忽略单个程序集检索错误
                }

                return null;
            });

            return type != null;
        }
        catch (Exception e)
        {
            // 忽略全局缓存错误
            UEDebug.LogError("检索类型失败：" + e.Message);
            return false;
        }
    }
}