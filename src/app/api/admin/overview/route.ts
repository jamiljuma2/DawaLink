import {NextResponse} from 'next/server';import {db} from '@/lib/db';import {getSession} from '@/lib/auth';
export async function GET(){
	const session=await getSession();
	if(session?.role!=='NATIONAL_ADMIN')return NextResponse.json({error:'National administrator required'},{status:403});

	const today=new Date();
	const periodStart=new Date(Date.UTC(today.getUTCFullYear(),today.getUTCMonth(),today.getUTCDate()-6));
	const [facilities,users,medicines,openReports,pending,facilityGroups,events]=await Promise.all([
		db.facility.count(),
		db.user.count(),
		db.medicine.count(),
		db.stockReport.count({where:{status:'OPEN'}}),
		db.facility.count({where:{status:'PENDING'}}),
		db.facility.groupBy({by:['status'],_count:{_all:true}}),
		db.inventoryEvent.findMany({where:{createdAt:{gte:periodStart}},select:{createdAt:true}}),
	]);

	const activity=Array.from({length:7},(_,index)=>{
		const date=new Date(periodStart);
		date.setUTCDate(periodStart.getUTCDate()+index);
		const key=date.toISOString().slice(0,10);
		return {date:key,label:new Intl.DateTimeFormat('en-KE',{weekday:'short',timeZone:'UTC'}).format(date),count:0};
	});
	const activityByDate=new Map(activity.map(day=>[day.date,day]));
	for(const event of events){
		const day=activityByDate.get(event.createdAt.toISOString().slice(0,10));
		if(day)day.count++;
	}

	return NextResponse.json({
		facilities,users,medicines,openReports,pending,
		facilityStatuses:facilityGroups.map(group=>({status:group.status,count:group._count._all})),
		inventoryActivity:activity,
	});
}
