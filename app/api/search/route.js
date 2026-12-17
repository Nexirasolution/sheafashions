export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { dbConnect } from '@/lib/mongodb';
import Product from '@/models/Product';

export async function GET(req) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get('q') || '').trim().slice(0, 60);
    if (!q) return NextResponse.json({ products: [] });

    // treat special characters like ( or + as plain text
    const safe = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = { $regex: safe, $options: 'i' };

    const products = await Product.find({
      isActive: true,
      $or: [
        { sku: regex },
        { 'variants.sizes.sku': regex },
        { name: regex },
        { tags: regex },
        { description: regex },
      ],
    })
      .limit(20)
      .select('name slug sku basePrice variants')
      .lean();

    return NextResponse.json({ products });
  } catch (err) {
    console.error('GET /api/search error:', err);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}