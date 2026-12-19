import { NextResponse } from 'next/server';
import { z } from 'zod';
import { randomBytes, scrypt as scryptCallback } from 'node:crypto';
import { promisify } from 'node:util';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { signSession } from '@/lib/auth';

const scrypt = promisify(scryptCallback);
const schema = z.object({
  ownerName: z.string().trim().min(2),
  email: z.string().email(),
  password: z.string().min(12),
  facilityName: z.string().trim().min(2),
  facilityType: z.string().trim().min(2),
  phone: z.string().trim().min(7),
  facilityEmail: z.string().email().optional().or(z.literal('')),
  address: z.string().trim().min(3),
  county: z.string().trim().min(2),
  subcounty: z.string().trim().min(2),
  town: z.string().trim().min(2),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const values = parsed.data;
  const email = values.email.toLowerCase();
  const exists = await db.user.findUnique({ where: { email } });
  if (exists) {
    return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
  }

  const salt = randomBytes(16).toString('hex');
  const key = await scrypt(values.password, salt, 64) as Buffer;
  const passwordHash = `scrypt$${salt}$${key.toString('hex')}`;

  const user = await db.$transaction(async tx => {
    const account = await tx.user.create({
      data: {
        name: values.ownerName,
        email,
        passwordHash,
        role: 'FACILITY_ADMIN',
        emailVerifiedAt: new Date(),
      },
    });

    await tx.facility.create({
      data: {
        name: values.facilityName,
        facilityType: values.facilityType,
        phone: values.phone,
        email: values.facilityEmail || null,
        address: values.address,
        county: values.county,
        subcounty: values.subcounty,
        town: values.town,
        latitude: values.latitude,
        longitude: values.longitude,
        status: 'PENDING',
        memberships: { create: { userId: account.id, permission: 'ADMIN' } },
      },
    });

    return account;
  });

  (await cookies()).set('session', signSession({ userId: user.id, role: user.role }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 86400,
  });

  return NextResponse.json({ id: user.id, email: user.email }, { status: 201 });
}