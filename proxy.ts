import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  // Redirect root path to /market/search
  if (request.nextUrl.pathname === '/') {
    return NextResponse.redirect(new URL('/market', request.url))
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: '/',
}