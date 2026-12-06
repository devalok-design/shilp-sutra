'use client'

import * as React from 'react'

export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
export type IconStroke = 'light' | 'regular' | 'bold'

export interface IconContextValue {
  size?: IconSize
  stroke?: IconStroke
}

const IconContext = React.createContext<IconContextValue>({})

/**
 * Sets the default size and/or stroke for every `<Icon>` below it.
 *
 * Providers nest: whatever this one leaves unset is inherited from the
 * provider above it. Components that set an icon size for their own content
 * (Button, TopBar, BottomNavbar…) therefore keep an app-wide
 * `<IconProvider stroke="light">` instead of resetting it to regular.
 */
export function IconProvider({
  size,
  stroke,
  children,
}: IconContextValue & { children: React.ReactNode }) {
  const parent = React.useContext(IconContext)
  const resolvedSize = size ?? parent.size
  const resolvedStroke = stroke ?? parent.stroke
  const value = React.useMemo(
    () => ({ size: resolvedSize, stroke: resolvedStroke }),
    [resolvedSize, resolvedStroke],
  )
  return <IconContext.Provider value={value}>{children}</IconContext.Provider>
}

export function useIconContext(): IconContextValue {
  return React.useContext(IconContext)
}

export { IconContext }
