<a name="CmdInput"></a>

## CmdInput() ⇒

<p>命令输入组件，提供命令输入、自动补全、历史记录等功能</p>

**Kind**: global function  
**Returns**: <p>命令输入组件 JSX 元素</p>  
**State**: httpAddr - http 服务器地址  
**State**: cmdHistory - 命令历史记录  
**State**: filteredCmd - 命令过滤结果  
**State**: historyIdx - 命令历史记录索引  
**State**: typeByHuman - 是否手动输入  
**State**: selectedIndex - 推荐命令记录选中索引  
**State**: isComposing - 是否正在用输入法输入  
**State**: ghostText - 历史命令自动补全提示  
**State**: inputValue - 输入框当前值  
**State**: isCmdSuggestVis - 是否显示命令建议  
**State**: availableCommands - 可用命令列表

* [CmdInput()](#CmdInput) ⇒
    * [~inputRefs](#CmdInput..inputRefs)
    * [~handleInputChange(e)](#CmdInput..handleInputChange)
    * [~handleCompositionStart()](#CmdInput..handleCompositionStart)
    * [~handleCompositionEnd()](#CmdInput..handleCompositionEnd)

<a name="CmdInput..inputRefs"></a>

### CmdInput~inputRefs

<p>输入框快捷键处理</p>

**Kind**: inner constant of [<code>CmdInput</code>](#CmdInput)  
<a name="CmdInput..handleInputChange"></a>

### CmdInput~handleInputChange(e)

<p>处理输入框值变化事件</p>

**Kind**: inner method of [<code>CmdInput</code>](#CmdInput)

| Param | Description      |
|-------|------------------|
| e     | <p>输入框变更事件对象</p> |

<a name="CmdInput..handleCompositionStart"></a>

### CmdInput~handleCompositionStart()

<p>处理输入法组合开始事件</p>

**Kind**: inner method of [<code>CmdInput</code>](#CmdInput)  
<a name="CmdInput..handleCompositionEnd"></a>

### CmdInput~handleCompositionEnd()

<p>处理输入法组合结束事件</p>

**Kind**: inner method of [<code>CmdInput</code>](#CmdInput)  
