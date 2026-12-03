'use client'

import { createContext, useCallback, useContext, useEffect, useReducer, useState } from 'react'
import { Alert, Button, Col, Form, FormGroup, Input, Label, Modal, ModalBody, ModalFooter, ModalHeader, Row } from 'reactstrap'
import { useUser } from './UserProvider'
import api from '../api'
import { useAuth, ValidatorProvider } from 'react-admin-base'
import { Validator, ValueValidator } from 'react-admin-base-bootstrap'

const LoginContext = createContext()

export default function LoginProvider({ children }) {
  const [isLogin, setLogin] = useState(0)

  return <LoginContext.Provider value={setLogin}>
    {isLogin === 1 && <LoginModal onDone={a => setLogin(0)} />}
    {isLogin === 2 && <RegisterModal onDone={a => setLogin(0)} />}
    {isLogin === 3 && <ResetModal onDone={a => setLogin(0)} />}
    {children}
  </LoginContext.Provider>
}

export function useLoginGuard() {
  const user = useUser()
  const setLogin = useLogin()

  const [resolve, setResolve] = useState()

  useEffect(function() {
    if (user && resolve) {
      setResolve(null)
      resolve.fnc(true)
    }
  }, [user, resolve, setResolve])

  return useCallback(function() {
    if (!user) {
      setLogin(1)
      return new Promise(resolve => {
        setResolve({ fnc: resolve })
      })
    }

    return true
  }, [user, setLogin, setResolve])
}

export function useLogin() {
  return useContext(LoginContext) || []
}

function LoginModal({ onDone }) {
  const auth = useAuth() || []
  const [api] = auth

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState()
  const [loading, setLoading] = useState(false)
  const setLogin = useLogin()

  const onLogin = useCallback(async function(e) {
    e.preventDefault()

    setLoading(true)
    try {
      await api.log_in(username, password)
      onDone()
    } catch (e) {
      setError(e)
    } finally {
      setLoading(false)
    }
  }, [api, username, password, onDone])

  return <Modal isOpen toggle={onDone}>
    <ModalHeader toggle={onDone}>
      Login
    </ModalHeader>
    <ValidatorProvider>
      <Form onSubmit={onLogin}>
        <ModalBody>
          <FormGroup>
            <Label>Username</Label>
            <Validator name='username' type='required'>
              <Input
                type='text'
                value={username}
                onChange={a => setUsername(a.currentTarget.value)}
                disabled={!!loading}
              />
            </Validator>
          </FormGroup>

          <FormGroup>
            <Label>Password</Label>
            <Validator name='password' type='required'>
              <Input
                type='password'
                value={password}
                onChange={a => setPassword(a.currentTarget.value)}
                disabled={!!loading}
              />
            </Validator>
          </FormGroup>
        </ModalBody>
        <ModalFooter>
          <Button block color='primary' disabled={!!loading}>
            {!loading ? 'Login' : <><i className='fas fa-spin fa-spinner' /> Loading...</>}
          </Button>

          {error && <Alert color='danger'>{error.message}</Alert>}
          <Button type='button' onClick={() => setLogin(2)} className={'btn button btn-primary w-100 '}>
            Register an account
          </Button>

          <Button type='button' outline color='primary' onClick={() => setLogin(3)} className={'w-100'}>
            Forgot password
          </Button>
        </ModalFooter>
      </Form>
    </ValidatorProvider>
  </Modal>
}

function VerifyModal({ url, body, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false)
  const [code, setCode] = useState('')
  const [error, setError] = useState()

  const onSubmit = useCallback(async function(e) {
    e.preventDefault()

    setLoading(true)
    try {
      const newUrl = url + (url.includes('?') ? '&' : '?') + 'code=' + encodeURIComponent(code)

      await api(newUrl)

      onSuccess(newUrl)
    } catch (e) {
      setError(e)
    } finally {
      setLoading(false)
    }
  }, [url, body, code, onSuccess])

  return <Modal isOpen toggle={onClose}>
    <ModalHeader toggle={onClose}>
      One Time Verification
    </ModalHeader>
    <ValidatorProvider>
      <Form onSubmit={onSubmit}>
        <ModalBody>
          <FormGroup>
            <Label>One Time Verification Code</Label>
            <Validator name='code' type='required|numeric'>
              <Input
                type='text'
                value={code}
                onChange={a => setCode(a.currentTarget.value)}
                disabled={!!loading}
              />
            </Validator>
          </FormGroup>
        </ModalBody>
        <ModalFooter>
          {error && <Alert color='danger'>{error.message}</Alert>}
          <Button block color='primary' disabled={!!loading}>
            {!loading ? 'Verify' : <><i className='fas fa-spin fa-spinner' /> Loading...</>}
          </Button>
        </ModalFooter>
      </Form>
    </ValidatorProvider>
  </Modal>
}

function RegisterModal({ onDone }) {
  const [data, setData] = useReducer((a, b) => ({ ...a, ...b }), {})
  const [error, setError] = useState()
  const [loading, setLoading] = useState(false)
  const auth = useAuth() || []
  const [authApi] = auth

  const onLogin = useCallback(async function(e) {
    e.preventDefault()

    setLoading(true)
    try {

      await api('/register', {
        method: 'POST',
        body: JSON.stringify({name: data.name, surname: data.surname, email: data.email, password: data.password}),
        headers: {
          'Content-Type': 'application/json'
        }
      })

      await authApi.log_in(data.email, data.password)
      onDone()
    } catch (e) {
      setError(e)
    } finally {
      setLoading(false)
    }
  }, [data, authApi, onDone])

  return <Modal isOpen toggle={onDone}>
    <ModalHeader toggle={onDone}>
      Register
    </ModalHeader>
    <ValidatorProvider>
      <Form onSubmit={onLogin}>
        <ModalBody>
          <Row className='mb-3'>
            <Col md='2'>
              <Label htmlFor='register-name'>Name</Label>
            </Col>
            <Col md='10'>
              <Validator name='name' type='required'>
                <Input
                  id='register-name'
                  type='text'
                  value={data.name || ''}
                  onChange={a => setData({ name: a.currentTarget.value })}
                  disabled={!!loading}
                />
              </Validator>
            </Col>
          </Row>
          <FormGroup>
            <Label htmlFor='register-surname'>Surname</Label>
            <Input id='register-surname' value={data.surname || ''} disabled={loading}
                   onChange={e => setData({surname: e.currentTarget.value})} />
          </FormGroup>
          <Row className='mb-3'>
            <Col md='2'>
              <Label htmlFor='register-email'>E-Mail</Label>
            </Col>
            <Col md='10'>
              <Validator name='email' type='required|email'>
                <Input id='register-email' type='email' value={data.email || ''}
                       onChange={a => setData({ email: a.currentTarget.value })} />
              </Validator>
            </Col>
          </Row>
          <Row className='mb-3'>
            <Col md='2'>
              <Label> Password</Label>
            </Col>
            <Col md='10'>
              <ValueValidator
                name='password'
                value={data.password}
                type='required'
              >
                <Input
                  minLength='12'
                  type='password'
                  value={data.password || ''}
                  onChange={(a) =>
                    setData({ password: a.currentTarget.value })
                  }
                  disabled={loading}
                  autoComplete='new-password'
                />
              </ValueValidator>
            </Col>
          </Row>

          <Row className='mb-3'>
            <Col md='2'>
              <Label> Password (again)</Label>
            </Col>
            <Col md='10'>

              <Validator
                name='password2'
                type={
                  !data.password
                    ? []
                    : ['required', { in: [data.password || ''] }]
                }
              >
                <Input
                  minLength='12'
                  type='password'
                  value={data.password2 || ''}
                  onChange={(a) =>
                    setData({ password2: a.currentTarget.value })
                  }
                  disabled={loading}
                  autoComplete='new-password'
                />
              </Validator>
            </Col>
          </Row>

        </ModalBody>
        <ModalFooter>
          {error && <Alert color='danger'>{error.message}</Alert>}
          <Button block color='primary' disabled={!!loading}>
            {!loading ? 'Register' : <><i className='fas fa-spin fa-spinner' /> Loading...</>}
          </Button>
        </ModalFooter>
      </Form>
    </ValidatorProvider>
  </Modal>
}

function ResetModal({ onDone }) {
  const [data, setData] = useReducer((a, b) => ({ ...a, ...b }), {})
  const [error, setError] = useState()
  const [loading, setLoading] = useState(false)
  const [url, setUrl] = useState()
  const auth = useAuth() || []
  const [authApi] = auth
  const [finalUrl, setFinalUrl] = useState()

  const onLogin = useCallback(async function(e) {
    e.preventDefault()

    setLoading(true)
    try {

      const url = await api('/reset', {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          'Content-Type': 'application/json'
        }
      })

      setUrl(url)
    } catch (e) {
      setError(e)
    } finally {
      setLoading(false)
    }
  }, [data, onDone])

  const handleOtpCorrect = useCallback(function(finalUrl) {
    setFinalUrl(finalUrl)
  }, [setFinalUrl])

  const handleLogin = useCallback(async function(e) {
    e.preventDefault()

    setLoading(true)
    try {
      await api(finalUrl, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          'Content-Type': 'application/json'
        }
      })

      await authApi.log_in(data.email, data.password)
      onDone()
    } catch (e) {
      setError(e)
    } finally {
      setUrl(null)
      setLoading(false)
    }
  }, [data, authApi, finalUrl, onDone])

  if (url && !finalUrl)
    return <VerifyModal
      url={url}
      body={data}
      onClose={onDone}
      onSuccess={handleOtpCorrect}
    />

  return <Modal isOpen toggle={onDone}>
    <ModalHeader toggle={onDone}>
      Reset password
    </ModalHeader>
    <ValidatorProvider>
      <Form onSubmit={finalUrl ? handleLogin : onLogin}>
        <ModalBody>
          <Row className='mb-3'>
            <Col md='2'>
              <Label htmlFor='text-input'>E-Mail</Label>
            </Col>
            <Col md='10'>
              <Validator name='email' type='required'>
                <Input type='text' value={data.email}
                       onChange={a => setData({ email: a.currentTarget.value })} disabled={!!finalUrl} />
              </Validator>
            </Col>
          </Row>

          {!!finalUrl && <>
            <Row className='mb-3'>
              <Col md='2'>
                <Label> Password</Label>
              </Col>
              <Col md='10'>
                <ValueValidator
                  name='password'
                  value={data.password}
                  type='required'
                >
                  <Input
                    minLength='12'
                    type='password'
                    value={data.password || ''}
                    onChange={(a) =>
                      setData({ password: a.currentTarget.value })
                    }
                    disabled={loading}
                    autoComplete='new-password'
                  />
                </ValueValidator>
              </Col>
            </Row>

            <Row className='mb-3'>
              <Col md='2'>
                <Label> Password (again)</Label>
              </Col>
              <Col md='10'>

                <Validator
                  name='password2'
                  type={
                    !data.password
                      ? []
                      : ['required', { in: [data.password || ''] }]
                  }
                >
                  <Input
                    minLength='12'
                    type='password'
                    value={data.password2 || ''}
                    onChange={(a) =>
                      setData({ password2: a.currentTarget.value })
                    }
                    disabled={loading}
                    autoComplete='new-password'
                  />
                </Validator>
              </Col>
            </Row>
          </>}


        </ModalBody>
        <ModalFooter>
          {error && <Alert color='danger'>{error.message}</Alert>}
          <Button block color='primary' disabled={!!loading}>
            {!loading ? 'Reset Password' : <><i className='fas fa-spin fa-spinner' /> Loading...</>}
          </Button>
        </ModalFooter>
      </Form>
    </ValidatorProvider>
  </Modal>
}
