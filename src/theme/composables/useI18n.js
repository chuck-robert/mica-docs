import { ref } from 'vue';

export const micaMessages = {
    'zh-CN': {
        common: { close: '关闭' },
        switch: { label: '开关' },
        breadcrumb: { label: '面包屑' },
        otp: { label: '验证码', position: '{label}第 {index} 位' },
        popover: { label: '悬浮弹窗' },
        progress: { label: '进度', indeterminate: '正在处理' },
        slider: { start: '起始值', end: '结束值' },
        modal: { close: '关闭弹窗' },
        drawer: { close: '关闭抽屉' },
        badge: { unread: '有未读内容' },
        todo: { label: '待办事项', remove: '删除待办' },
        list: { edit: '编辑列表项', remove: '删除列表项' },
        window: {
            title: '浮窗',
            minimize: '最小化',
            maximize: '最大化',
            restore: '还原',
            close: '关闭'
        },
        stepper: {
            label: '步骤',
            progress: '第 {current} 步，共 {total} 步',
            prev: '上一步',
            next: '下一步',
            finish: '完成'
        },
        carousel: {
            label: '轮播图',
            prev: '上一张',
            next: '下一张',
            slide: '第 {index} 张'
        },
        upload: {
            label: '上传文件',
            choose: '选择文件',
            drop: '拖拽文件到此处，或点击选择',
            remove: '移除文件'
        },
        color: {
            label: '颜色选择器',
            open: '打开调色板',
            area: '饱和度与明度',
            alpha: '透明度',
            mode: '颜色模式',
            hue: '色相',
            saturation: '饱和度',
            lightness: '明度',
            done: '完成'
        },
        header: {
            label: '页头',
            nav: '主导航'
        },
        footer: {
            label: '页脚'
        },
        pagination: {
            label: '分页',
            prev: '上一页',
            next: '下一页',
            page: '第 {page} 页',
            load: '加载更多',
            loading: '加载中…',
            noMore: '没有更多了'
        },
        transfer: {
            label: '穿梭框',
            source: '可选',
            target: '已选',
            moveRight: '移到右侧',
            moveLeft: '移到左侧',
            empty: '暂无数据'
        },
        input: {
            invalidPattern: '匹配规则无效',
            invalidMatch: '输入内容不符合匹配规则'
        },
        tagInput: {
            placeholder: '输入后按回车添加',
            remove: '移除标签'
        },
        loading: {
            label: '加载中'
        },
        skeleton: {
            label: '内容加载中'
        },
        tree: {
            label: '树形组件',
            expand: '展开',
            collapse: '收起',
            empty: '暂无数据'
        },
        splitter: {
            label: '可拖拽分割框'
        },
        rating: {
            label: '评分',
            star: '{value} 星'
        },
        calendar: {
            label: '日历',
            prevMonth: '上个月',
            nextMonth: '下个月',
            prevYear: '上一组年份',
            nextYear: '下一组年份',
            today: '今天',
            year: '年份',
            month: '月份'
        },
        timePicker: {
            placeholder: '选择时间',
            hour: '时',
            minute: '分',
            second: '秒',
            confirm: '确定',
            clear: '清除',
            now: '现在'
        },
    },
    'en-US': {
        common: { close: 'Close' },
        switch: { label: 'Switch' },
        breadcrumb: { label: 'Breadcrumb' },
        otp: { label: 'Verification code', position: '{label} digit {index}' },
        popover: { label: 'Popover' },
        progress: { label: 'Progress', indeterminate: 'Processing' },
        slider: { start: 'Start value', end: 'End value' },
        modal: { close: 'Close dialog' },
        drawer: { close: 'Close drawer' },
        badge: { unread: 'Unread items' },
        todo: { label: 'To-do list', remove: 'Delete to-do' },
        list: { edit: 'Edit item', remove: 'Delete item' },
        window: {
            title: 'Floating window',
            minimize: 'Minimize',
            maximize: 'Maximize',
            restore: 'Restore',
            close: 'Close'
        },
        stepper: {
            label: 'Steps',
            progress: 'Step {current} of {total}',
            prev: 'Previous',
            next: 'Next',
            finish: 'Finish'
        },
        carousel: {
            label: 'Carousel',
            prev: 'Previous slide',
            next: 'Next slide',
            slide: 'Slide {index}'
        },
        upload: {
            label: 'Upload files',
            choose: 'Choose file',
            drop: 'Drop files here, or click to select',
            remove: 'Remove file'
        },
        color: {
            label: 'Color picker',
            open: 'Open color panel',
            area: 'Saturation and brightness',
            alpha: 'Alpha',
            mode: 'Color mode',
            hue: 'Hue',
            saturation: 'Saturation',
            lightness: 'Lightness',
            done: 'Done'
        },
        header: {
            label: 'Header',
            nav: 'Main navigation'
        },
        footer: {
            label: 'Footer'
        },
        pagination: {
            label: 'Pagination',
            prev: 'Previous page',
            next: 'Next page',
            page: 'Page {page}',
            load: 'Load more',
            loading: 'Loading…',
            noMore: 'No more items'
        },
        transfer: {
            label: 'Transfer',
            source: 'Available',
            target: 'Selected',
            moveRight: 'Move right',
            moveLeft: 'Move left',
            empty: 'No data'
        },
        input: {
            invalidPattern: 'Invalid match rule',
            invalidMatch: 'Value does not match the required pattern'
        },
        tagInput: {
            placeholder: 'Type and press Enter to add',
            remove: 'Remove tag'
        },
        loading: {
            label: 'Loading'
        },
        skeleton: {
            label: 'Loading content'
        },
        tree: {
            label: 'Tree',
            expand: 'Expand',
            collapse: 'Collapse',
            empty: 'No data'
        },
        splitter: {
            label: 'Resizable splitter'
        },
        rating: {
            label: 'Rating',
            star: '{value} star(s)'
        },
        calendar: {
            label: 'Calendar',
            prevMonth: 'Previous month',
            nextMonth: 'Next month',
            prevYear: 'Previous years',
            nextYear: 'Next years',
            today: 'Today',
            year: 'Year',
            month: 'Month'
        },
        timePicker: {
            placeholder: 'Select time',
            hour: 'Hour',
            minute: 'Minute',
            second: 'Second',
            confirm: 'Confirm',
            clear: 'Clear',
            now: 'Now'
        },
    }
};

export const micaLocales = Object.keys(micaMessages);
export const micaLocale = ref('zh-CN');

function lookup(source, key) {
    return key.split('.').reduce((value, part) => (
        value && Object.prototype.hasOwnProperty.call(value, part) ? value[part] : undefined
    ), source);
}

export function setMicaLocale(locale) {
    if (Object.prototype.hasOwnProperty.call(micaMessages, locale)) {
        micaLocale.value = locale;
    }
    return micaLocale.value;
}

export function translate(key, params = {}) {
    const value = lookup(micaMessages[micaLocale.value], key)
        ?? lookup(micaMessages['zh-CN'], key)
        ?? key;

    return String(value).replace(/\{(\w+)\}/g, (_, name) => (
        Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : ''
    ));
}

export function useI18n() {
    return {
        locale: micaLocale,
        t: translate,
        setLocale: setMicaLocale
    };
}
