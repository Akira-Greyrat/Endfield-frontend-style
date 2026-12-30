# 库存、选择与确认

[物资仓库](../examples/depot.html)把八种可下载的原创物资、筛选、排序、步骤、确认和撤销串在一起。示例只修改内存，刷新恢复。完整事件绑定见 [depot.js](../examples/depot.js)。

## 可复用结构

在 .ef 内使用以下片段。引入 endfield.css、endfield-ui.css 和 [endfield-ui.js](../assets/endfield-ui.js)。按钮组用 aria-pressed 表达选择，保留每一个原生按钮的键盘行为。

```html
<div class="ef-segments" role="group" aria-label="物资分类">
  <button type="button" aria-pressed="true" data-group="all">全部</button>
  <button type="button" aria-pressed="false" data-group="part">零件</button>
</div>
<div class="ef-slots" role="group" aria-label="筛选结果">
  <button type="button" class="ef-slot" aria-pressed="true" style="--rank:#fdd647">
    <img src="./assets/items/cell.svg" alt="">储能电芯<small>等级 4 · 12 件</small>
  </button>
</div>
```

```js
const categories = document.querySelector('.ef-segments')
const list = document.querySelector('.ef-slots')
const stopCategories = EFUI.segments(categories, button => {
  list.dispatchEvent(new CustomEvent('filter', {detail:button.dataset.group}))
})
const stopGrid = EFUI.grid(list)
// 卸载时执行 stopGrid() 和 stopCategories()
```

在业务层处理 filter 事件。分类按钮集合保持稳定，文字变宽、换行和窗口变化会触发重测。动态增删分类需先停止再重新挂载。物资容器可直接替换子元素。方向键按当前列数移动焦点，Home / End 跳到首尾，Enter / 空格通过原生 click 确认选择。焦点用虚线，已选用四角。

## 数据约束

1. 选中状态保存稳定 ID。重新排序后保留同一条目。搜索隐藏已选项时选择首个匹配项，无结果则清空详情，禁止领用。
2. .ef-stats 显示筛选后种类、件数以及本次累计操作。库存条以总库存为分母，筛选不改变分母。数字立即呈现，.ef-fill 只负责初次入场。
3. .ef-steps 用有序列表，已结束节点加 .done，当前节点用 aria-current="step"。取消回到选择阶段，确认后更新详情与总量。触发按钮在余量为零时禁用，把焦点移至可执行的下一步。
4. 对话框用 .ef-dialog 搭配 .ef-banner 或 .ef-wide。横幅依赖 decoration/signal-banner.svg。打开前清空 returnValue，关闭时只有明确确认才扣减。演示支持撤销最近一次领用。
5. 接真实接口时将扣减移到服务端确认后，防止重复提交，核对返回的条目 ID、库存版本和最新数量。撤销使用真实回退操作，失败展示错误和重试选项。不可把演示的本地加减直接当作远端成功。

## 验收路径

在装备分类搜索“扳手”，连续确认三次，应从 3 到 0 并禁用操作。撤销后应回到 1。再切通栏弹窗，按 Esc 取消后数量不变。输入无结果关键词并清空，检查焦点仍在输入框，键盘可以继续选中物资。
