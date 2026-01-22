// app/api/health/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
  const healthCheck = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'prod',
    version: process.env.npm_package_version || '1.0.0',
  };

  return NextResponse.json(healthCheck, { status: 200 });
}

export async function HEAD() {
  return new NextResponse(null, { status: 200 });
}