// -*- mode: javascript; js-indent-level: 2 -*-

import * as exec from '@actions/exec'
import fs = require('fs')
import * as os from 'os'
import * as path from 'path'
import * as tools from '../src/tools'

afterEach(() => {
  jest.restoreAllMocks()
})

test('ensureSnapd installs snapd if needed', async () => {
  expect.assertions(4)

  const accessMock = jest
    .spyOn(fs.promises, 'access')
    .mockImplementation(
      async (
        filename: fs.PathLike,
        mode?: number | undefined
      ): Promise<void> => {
        throw new Error('not found')
      }
    )
  const statMock = jest
    .spyOn(fs.promises, 'stat')
    .mockImplementation(async (filename: fs.PathLike): Promise<fs.Stats> => {
      const s = new fs.Stats()
      s.uid = 0
      s.gid = 0
      return s
    })
  const execMock = jest
    .spyOn(exec, 'exec')
    .mockImplementation(
      async (program: string, args?: string[]): Promise<number> => {
        return 0
      }
    )

  await tools.ensureSnapd()

  expect(accessMock).toHaveBeenCalled()
  expect(statMock).toHaveBeenCalled()
  expect(execMock).toHaveBeenNthCalledWith(1, 'sudo', [
    'apt-get',
    'update',
    '-q'
  ])
  expect(execMock).toHaveBeenNthCalledWith(2, 'sudo', [
    'apt-get',
    'install',
    '-qy',
    'snapd'
  ])
})

test('ensureSnapd refreshes snapd if already installed', async () => {
  expect.assertions(4)

  const accessMock = jest
    .spyOn(fs.promises, 'access')
    .mockImplementation(
      async (
        filename: fs.PathLike,
        mode?: number | undefined
      ): Promise<void> => {}
    )
  const statMock = jest
    .spyOn(fs.promises, 'stat')
    .mockImplementation(async (filename: fs.PathLike): Promise<fs.Stats> => {
      const s = new fs.Stats()
      s.uid = 0
      s.gid = 0
      return s
    })
  const execMock = jest
    .spyOn(exec, 'exec')
    .mockImplementation(
      async (program: string, args?: string[]): Promise<number> => {
        return 0
      }
    )

  await tools.ensureSnapd()

  expect(accessMock).toHaveBeenCalled()
  expect(statMock).toHaveBeenCalled()
  expect(execMock).toHaveBeenCalledTimes(1)
  expect(execMock).toHaveBeenCalledWith('sudo', ['snap', 'refresh', 'snapd'])
})

test('ensureSnapd fixes permissions on the root directory', async () => {
  expect.assertions(5)

  const accessMock = jest
    .spyOn(fs.promises, 'access')
    .mockImplementation(
      async (
        filename: fs.PathLike,
        mode?: number | undefined
      ): Promise<void> => {}
    )
  const statMock = jest
    .spyOn(fs.promises, 'stat')
    .mockImplementation(async (filename: fs.PathLike): Promise<fs.Stats> => {
      const s = new fs.Stats()
      s.uid = 500
      s.gid = 0
      return s
    })
  const execMock = jest
    .spyOn(exec, 'exec')
    .mockImplementation(
      async (program: string, args?: string[]): Promise<number> => {
        return 0
      }
    )

  await tools.ensureSnapd()

  expect(accessMock).toHaveBeenCalled()
  expect(statMock).toHaveBeenCalled()
  expect(execMock).toHaveBeenCalledTimes(2)
  expect(execMock).toHaveBeenNthCalledWith(1, 'sudo', [
    'snap',
    'refresh',
    'snapd'
  ])
  expect(execMock).toHaveBeenNthCalledWith(2, 'sudo', [
    'chown',
    'root:root',
    '/'
  ])
})

test('ensureSnapcraft installs Snapcraft if needed', async () => {
  expect.assertions(2)

  const accessMock = jest
    .spyOn(fs.promises, 'access')
    .mockImplementation(
      async (
        filename: fs.PathLike,
        mode?: number | undefined
      ): Promise<void> => {
        throw new Error('not found')
      }
    )
  const execMock = jest
    .spyOn(exec, 'exec')
    .mockImplementation(
      async (program: string, args?: string[]): Promise<number> => {
        return 0
      }
    )

  await tools.ensureSnapcraft()

  expect(accessMock).toHaveBeenCalled()
  expect(execMock).toHaveBeenNthCalledWith(1, 'sudo', [
    'snap',
    'install',
    '--classic',
    'snapcraft'
  ])
})

test('ensureSnapcraft is a no-op if Snapcraft is installed', async () => {
  expect.assertions(2)

  const accessMock = jest
    .spyOn(fs.promises, 'access')
    .mockImplementation(
      async (
        filename: fs.PathLike,
        mode?: number | undefined
      ): Promise<void> => {
        return
      }
    )
  const execMock = jest
    .spyOn(exec, 'exec')
    .mockImplementation(
      async (program: string, args?: string[]): Promise<number> => {
        return 0
      }
    )

  await tools.ensureSnapcraft()

  expect(accessMock).toHaveBeenCalled()
  expect(execMock).not.toHaveBeenCalled()
})
