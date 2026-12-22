import {NextResponse} from 'next/server';
import {db} from '@/lib/db';

export async function GET(){
  try{
    const [recentReports,facilities]=await Promise.all([
      db.inventory.findMany({
        where:{facility:{status:'APPROVED'},medicine:{active:true}},
        select:{id:true,quantity:true,lowStockThreshold:true,available:true,lastUpdatedAt:true,medicine:{select:{genericName:true,strength:true,dosageForm:true}},facility:{select:{name:true,town:true,county:true}}},
        orderBy:{lastUpdatedAt:'desc'},take:4,
      }),
      db.facility.findMany({
        where:{status:'APPROVED'},
        select:{id:true,name:true,facilityType:true,town:true,county:true},
        orderBy:{updatedAt:'desc'},take:3,
      }),
    ]);
    return NextResponse.json({recentReports,facilities},{headers:{'Cache-Control':'public, s-maxage=60, stale-while-revalidate=300'}});
  }catch{
    return NextResponse.json({error:'Public listings are temporarily unavailable.'},{status:503,headers:{'Cache-Control':'no-store'}});
  }
}
