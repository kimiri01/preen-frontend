import type { ThemeConfig } from 'antd'

/** pen.dev Host V2 시안 색상을 antd 테마로 옮긴 것 */
export const HOST_THEME: ThemeConfig = {
  token: {
    colorPrimary: '#4D7764',
    colorText: '#30363D',
    colorTextSecondary: '#7B828A',
    colorBorder: '#D4D8DC',
    colorBorderSecondary: '#E5E7EB',
  },
  components: {
    Layout: {
      headerBg: '#FFFFFF',
      headerHeight: 80,
      headerPadding: '0 28px',
      siderBg: '#FFFFFF',
      bodyBg: '#FFFFFF',
    },
    Menu: {
      itemHeight: 42,
      itemBorderRadius: 6,
      itemMarginInline: 0,
      itemMarginBlock: 2,
      itemPaddingInline: 12,
      iconSize: 18,
      iconMarginInlineEnd: 12,
      itemColor: '#30363D',
      itemHoverBg: '#F6F8F7',
      itemSelectedBg: '#EEF3EF',
      itemSelectedColor: '#4D7764',
      groupTitleColor: '#7B828A',
      groupTitleFontSize: 12,
      activeBarBorderWidth: 0,
    },
    Select: {
      optionSelectedBg: '#EEF3EF',
      optionSelectedColor: '#4D7764',
    },
    Table: {
      headerBg: '#F7F8F7',
      headerColor: '#7B828A',
      headerSplitColor: 'transparent',
    },
    Button: {
      primaryShadow: 'none',
    },
  },
}
