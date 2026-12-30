# 确认、设置和短提示

需要用户决定才打开模态框。成功保存用不抢焦点的状态区，字段错误靠近具体输入，持续任务保留可返回的进度。用 [组件页](../examples/variants-lab.html)检查校验、重置和取消。

## 可直接使用的确认框

```html
<button id="ask" class="ef-btn">清除筛选</button>
<dialog class="ef-dialog ef-trim" id="confirmClear" aria-labelledby="clearTitle">
  <form method="dialog">
    <h2 id="clearTitle">清除当前筛选条件？</h2>
    <p>所有记录会重新显示。</p>
    <div class="ef-group">
      <button value="cancel" class="ef-btn" autofocus>取消</button>
      <button value="clear" class="ef-btn primary">清除筛选</button>
    </div>
  </form>
</dialog>
```

```js
const opener = document.querySelector('#ask')
const modal = document.querySelector('#confirmClear')
opener.onclick = () => {
  modal.returnValue = ''
  modal.showModal()
  window.EFMotion?.reveal(modal)
}
modal.onclose = () => {
  if (modal.returnValue === 'clear') document.querySelector('#filters')?.reset()
  opener.focus()
}
```

打开时清空上次的 returnValue，避免第二次按 Esc 误用上次“清除”。将 #filters 换成业务表单并在 reset 后同步筛选条件。模态框宽度最大 460 px，高度最大 90dvh。较长说明在框内滚动，底部操作区避免遮住焦点。

## 保存与失败

设置页用草稿，取消和 Esc 丢弃草稿。异步保存时 preventDefault，提交期间禁止重复点击，失败时保留输入、恢复按钮并把具体原因放入可朗读的错误区。只有持久化成功后关闭，并在外层 role="status" 通知。危险操作明确写出对象和后果，焦点默认给安全选项。
