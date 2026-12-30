# 可中断转场

具体时长见[动效表](motion.md)。把业务状态保存在模型，过渡只控制可视层。每个元素只拥有一个活动的 EFMotion.play。新播放会停止旧播放，旧 done 不会执行。系统切入减少动态效果或页面隐藏会直接到末帧并触发当前 done。

## 切换读数

```js
let cancel
function showValue(el, value, direction) {
  cancel?.()
  const draw = () => { el.textContent = value }
  cancel = EFMotion.roll(el, draw, direction)
}
// 卸载并复用节点时同时清掉 translate
function release(el) {
  cancel?.()
  el.style.translate = ''
}
```

上述绑定供单一读数使用。多个独立读数分别保存取消函数。将外框设为 overflow:hidden，单位随数值一起切换。数据高频刷新时直接更新文本，仅在用户切换指标时滚动。切换过程中取消并保留当前节点时立即绘制最新值，避免停在旧数据。

## 换页和长任务

- 用户进入内容区，先渲染可操作内容，再调用 EFMotion.reveal(panel)。候选行调用 EFMotion.reveal(row, 'candidate', true) 使用 140 ms 轻量揭示。
- 切页保留标题和筛选栏，替换内容容器。播放前检查是否已由 data-ef-enter 做过入场，同一层只选择一种。
- 长任务在请求发出时显示 .ef-wait，成功后移除再呈现结果。失败回到可编辑状态，取消请求后丢弃迟到结果。重播、倒放和拖动时间轴都不能创建新任务。
- 专注计时的[实现](../examples/focus.js)保存绝对结束时间。恢复时重新计算剩余秒数，暂停保存剩余毫秒。记录只在计时结束时写入一次，关闭动效时仍写入。后台计时受浏览器调度约束，时间到后可能在恢复页面时才更新。

验收时在 360 ms 换字点前后快速改选，按 Esc 退出启动，在 1 秒长按阈值前松开，以及切换系统减少动态效果。检查没有旧结果回写、残留变换和重复完成提示。
