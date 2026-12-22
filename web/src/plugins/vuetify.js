import { createVuetify } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg'
import { ro } from 'vuetify/locale'

export default createVuetify({
  theme: { defaultTheme: 'light' },
  icons: { defaultSet: 'mdi', aliases, sets: { mdi } },
  locale: { locale: 'ro', messages: { ro } },
})
