export const index = [
  {
    path: 'message/bale',
    name: 'Panel.Message.Bale',
    meta: { pageCategory: 'پیام' },
    component: () => import('src/pages/panel/message/bale.vue')
  },
  {
    path: 'message/templates',
    name: 'Panel.Message.Templates',
    meta: { pageCategory: 'پیام', roles: ['Admin'] },
    component: () => import('src/pages/panel/message/templates.vue')
  }
]
