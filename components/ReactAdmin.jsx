'use client'

import { useEffect, useState } from 'react'
import { App, AuthProvider } from 'react-admin-base'
import LoginProvider from '@/providers/LoginProvider'
import { UserProvider } from '@/providers/UserProvider'
import UploadConfig from '@/providers/UploadProvider'
import { IntlProvider } from 'react-intl'
import {publicApiEndpoint} from '../config/api.mjs'

const languages = {
  en: {
    icon: 'https://cdnjs.cloudflare.com/ajax/libs/flag-icon-css/3.4.3/flags/4x3/ca.svg',
    name: 'English',
    messages: {
      'app.name': 'ISESER'
    }
  }
}

export default function ReactAdminApp({ children }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return children
  }

  return <App id='iseser' endpoint={publicApiEndpoint} name='ISESER'>
    <IntlProvider locale='en' messages={languages.en.messages}>
      <AuthProvider tokenEndpoint='/token'
        client_id={process.env.NEXT_PUBLIC_CLIENT_ID || 'symposium-website'}
        client_secret={process.env.NEXT_PUBLIC_CLIENT_SECRET || 'symposium-website'}>
        <UploadConfig>
          <UserProvider>
            <LoginProvider>
              {children}
            </LoginProvider>
          </UserProvider>
        </UploadConfig>
      </AuthProvider>
    </IntlProvider>
  </App>
}
