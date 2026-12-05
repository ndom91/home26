import { useEffect, useLayoutEffect } from 'react'

/** useLayoutEffect in the browser, useEffect during prerender (where layout effects warn). */
export const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
