export const inputPatterns = {
    phone: {
        label: '手机号码',
        description: '中国大陆 11 位手机号码',
        pattern: '^1[3-9]\\d{9}$',
        message: '请输入正确的 11 位手机号码',
        example: '13800138000'
    },
    'id-card': {
        label: '身份证号',
        description: '15 位或 18 位身份证号码',
        pattern: '^(?:\\d{15}|\\d{17}[\\dXx])$',
        message: '请输入正确的身份证号码',
        example: '11010119900307777X'
    },
    email: {
        label: '邮箱',
        description: '常规电子邮箱地址',
        pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$',
        message: '请输入正确的邮箱地址',
        example: 'hello@example.com'
    },
    url: {
        label: '网址',
        description: '以 http:// 或 https:// 开头的网址',
        pattern: '^https?:\\/\\/[^\\s]+$',
        message: '请输入以 http:// 或 https:// 开头的网址',
        example: 'https://example.com/docs'
    },
    chinese: {
        label: '中文',
        description: '仅包含中文字符',
        pattern: '^[\\u4e00-\\u9fa5]+$',
        message: '只能输入中文字符',
        example: '你好世界'
    },
    english: {
        label: '英文字母',
        description: '仅包含英文字母',
        pattern: '^[A-Za-z]+$',
        message: '只能输入英文字母',
        example: 'MicaUI'
    },
    alphanumeric: {
        label: '字母或数字',
        description: '仅包含英文字母与数字',
        pattern: '^[A-Za-z0-9]+$',
        message: '只能输入英文字母或数字',
        example: 'mica2025'
    },
    username: {
        label: '用户名',
        description: '字母开头，4-16 位字母、数字或下划线',
        pattern: '^[A-Za-z][A-Za-z0-9_]{3,15}$',
        message: '用户名需以字母开头，长度为 4-16 位',
        example: 'mica_user'
    },
    password: {
        label: '密码',
        description: '6-20 位，至少包含字母与数字',
        pattern: '^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d!@#$%^&*._-]{6,20}$',
        message: '密码需为 6-20 位，并包含字母与数字',
        example: 'Mica1234'
    },
    integer: {
        label: '整数',
        description: '可以带负号的整数',
        pattern: '^-?\\d+$',
        message: '请输入整数',
        example: '-12'
    },
    'positive-integer': {
        label: '正整数',
        description: '大于 0 的整数',
        pattern: '^[1-9]\\d*$',
        message: '请输入正整数',
        example: '18'
    },
    decimal: {
        label: '小数',
        description: '整数或小数的数字格式',
        pattern: '^-?\\d+(?:\\.\\d+)?$',
        message: '请输入数字或小数',
        example: '3.14'
    },
    'positive-number': {
        label: '正数',
        description: '大于 0 的整数或小数',
        pattern: '^(?:[1-9]\\d*(?:\\.\\d+)?|0\\.\\d*[1-9]\\d*)$',
        message: '请输入大于 0 的数字',
        example: '0.5'
    },
    'postal-code': {
        label: '邮政编码',
        description: '6 位邮政编码',
        pattern: '^[1-9]\\d{5}$',
        message: '请输入正确的 6 位邮政编码',
        example: '100000'
    },
    'bank-card': {
        label: '银行卡号',
        description: '16-19 位数字',
        pattern: '^\\d{16,19}$',
        message: '请输入 16-19 位银行卡号',
        example: '6222021234567890123'
    },
    qq: {
        label: 'QQ 号',
        description: '5-11 位数字，且不以 0 开头',
        pattern: '^[1-9]\\d{4,10}$',
        message: '请输入正确的 QQ 号',
        example: '10001'
    },
    wechat: {
        label: '微信号',
        description: '字母开头，6-20 位字母、数字、下划线或短横线',
        pattern: '^[A-Za-z][A-Za-z0-9_-]{5,19}$',
        message: '微信号需以字母开头，长度为 6-20 位',
        example: 'mica_ui'
    },
    ipv4: {
        label: 'IPv4 地址',
        description: '点分十进制的 IPv4 地址',
        pattern: '^(?:(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)$',
        message: '请输入正确的 IPv4 地址',
        example: '192.168.1.1'
    },
    ipv6: {
        label: 'IPv6 地址',
        description: '完整写法的 IPv6 地址',
        pattern: '^(?:[0-9A-Fa-f]{1,4}:){7}[0-9A-Fa-f]{1,4}$',
        message: '请输入完整写法的 IPv6 地址',
        example: '2001:0db8:85a3:0000:0000:8a2e:0370:7334'
    },
    mac: {
        label: 'MAC 地址',
        description: '六组十六进制字符，使用冒号或短横线分隔',
        pattern: '^(?:[0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}$',
        message: '请输入正确的 MAC 地址',
        example: '00:1A:2B:3C:4D:5E'
    },
    date: {
        label: '日期',
        description: 'YYYY-MM-DD 格式',
        pattern: '^\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])$',
        message: '请输入 YYYY-MM-DD 格式的日期',
        example: '2025-01-31'
    },
    time: {
        label: '时间',
        description: 'HH:mm 格式，24 小时制',
        pattern: '^(?:[01]\\d|2[0-3]):[0-5]\\d$',
        message: '请输入 HH:mm 格式的时间',
        example: '09:30'
    },
    'hex-color': {
        label: '十六进制颜色',
        description: '3 位或 6 位十六进制颜色值',
        pattern: '^#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$',
        message: '请输入 #RGB 或 #RRGGBB 格式的颜色',
        example: '#4c6ef5'
    },
    uuid: {
        label: 'UUID',
        description: '标准的 36 位 UUID',
        pattern: '^[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-5][0-9A-Fa-f]{3}-[89abAB][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}$',
        message: '请输入正确的 UUID',
        example: '550e8400-e29b-41d4-a716-446655440000'
    },
    domain: {
        label: '域名',
        description: '常见域名格式，不包含协议',
        pattern: '^(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\\.)+[A-Za-z]{2,}$',
        message: '请输入正确的域名',
        example: 'example.com'
    },
    slug: {
        label: '短标识',
        description: '小写字母、数字与单个短横线',
        pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$',
        message: '请输入小写字母、数字或短横线组成的标识',
        example: 'mica-ui'
    },
    semver: {
        label: '语义化版本',
        description: 'MAJOR.MINOR.PATCH 格式',
        pattern: '^(?:0|[1-9]\\d*)\\.(?:0|[1-9]\\d*)\\.(?:0|[1-9]\\d*)(?:-[0-9A-Za-z-]+(?:\\.[0-9A-Za-z-]+)*)?(?:\\+[0-9A-Za-z-]+(?:\\.[0-9A-Za-z-]+)*)?$',
        message: '请输入正确的语义化版本号',
        example: '1.2.3'
    }
};

export const inputPatternList = Object.entries(inputPatterns).map(([id, value]) => ({
    id,
    ...value
}));
