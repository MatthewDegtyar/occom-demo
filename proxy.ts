// proxy.ts
// Place this file in the ROOT of your project (same level as app/, NOT inside app/)

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  // Redirect root path to /market/search
  if (request.nextUrl.pathname === '/') {
    return NextResponse.redirect(new URL('/market/search', request.url))
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: '/',
}