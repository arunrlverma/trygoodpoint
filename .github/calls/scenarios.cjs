// Each path is a self-contained scene. The first scene in each group is the animated spot.
const groups = [
['negotiation','Negotiation','Vendor','Check the price against the written offer before you say yes.',[
['setup','A $2,500 surprise','We don’t charge a setup fee.','Proposal · page 2','One-time setup fee of $2,500.','Can we take the $2,500 fee off page two before I sign?','Good catch. I’ll send a corrected copy.'],
['seats','The discount moved','That price starts at 20 seats.','Original quote','Annual discount applied to all 12 seats.','Our quote shows 12 seats. Can you honor that price?','Let me check whether we can keep the original discount.'],
['notice','Cancel anytime?','You can cancel whenever you want.','Renewal terms','Written notice required 60 days before renewal.','What happens if I cancel 30 days before renewal?','You’d still be billed for another year. Let’s look at that clause.']]],
['sales','Sales','Prospect','Try a follow-up question before offering a discount.',[
['cheaper','Before you cut the price','Your competitor is 30% cheaper.','Discovery notes','The buyer needs help migrating three teams.','Does their quote include migrating all three teams?','Actually, they charge separately for that.'],
['email','The polite brush-off','Just send me an email.','Earlier in the call','Finance wants an estimate of hours saved.','Would a one-page breakdown of hours saved help finance?','Yes, especially if you show it for a team of ten.'],
['budget','No budget left?','We’re out of budget this quarter.','Call transcript','Budget planning starts in two weeks.','Who should we include before the next planning meeting?','Our operations lead. Let’s get her on a call next week.']]],
['interview','Interview practice','Practice partner','Rehearse with a friend and turn your notes into concrete examples.',[
['mistake','The mistake question','Tell me about a mistake you made.','Practice notes','Missed a handoff. Added a checklist. No repeats in six weeks.','I missed a handoff. I added a checklist and tracked it for six weeks.','What did you put on the checklist?'],
['led','What did you actually do?','What part of the project did you own?','Sample résumé','Led 12 user interviews and redesigned onboarding.','I ran 12 interviews and used the findings to redesign onboarding.','Which finding changed the design most?'],
['impact','Show the impact','How do you know it worked?','Practice notes','Median support wait fell from 18 minutes to 6.','We tracked median wait time. It fell from 18 minutes to six.','How did you check that quality held up?']]],
['founders','Founders','Investor','Practice investor questions with your own pitch deck and notes.',[
['margin','Know your numbers','Where did gross margin land in Q3?','Q3 report','Gross profit $72,000 on $100,000 in revenue.','We hit 72% in Q3. Want to see the cost breakdown?','Yes. Which costs grew with usage?'],
['runway','Runway, on the spot','How long does your cash last?','Cash plan','Cash $600k. Current net burn $50k per month.','At today’s burn we have 12 months, before new hires.','What would the next hire do to that?'],
['churn','Which churn number?','Didn’t you say churn was 2%?','Metrics appendix','Monthly customer churn 2%. Monthly revenue churn 4%.','That was customer churn. Revenue churn was 4% that month.','Was that difference driven by one large customer?']]],
['recruiting','Recruiting','Candidate','Follow up on the work someone describes, using their own words.',[
['built','Ask about the work','I built our onboarding system.','Sample résumé','Co-led a rollout across four offices.','Which part did you build yourself, and where did you collaborate?','I built the training materials. The IT team handled access.'],
['launch','One word to unpack','I owned the entire launch.','Interview notes','Three teams shared the launch calendar.','Can you walk me through one decision that was yours to make?','I chose the pilot group and set the rollout dates.'],
['growth','Behind the 40%','We grew signups by 40%.','Portfolio notes','The team changed pricing and redesigned the signup form.','How did you separate the effect of each change?','We tested the form first, before the pricing change.']]],
['consulting','Consulting','Client','Check the right project file while the client is still on the call.',[
['invoice','The invoice question','Why did June cost twice as much?','Expense report','Monthly costs $12,000. Annual premium paid in June $12,000.','June included the annual premium. Our monthly costs stayed flat.','Can you split that out in the report?'],
['pilot','Find the pilot result','Which pilot site finished first?','Rollout tracker','Leeds finished May 8. Bristol finished May 13.','Leeds finished on May 8, five days ahead of Bristol.','What did Leeds do differently?'],
['savings','A $40,000 difference','Are we saving $120,000 this year?','Business case','Annual savings $120k. One-time migration cost $40k.','That’s before migration. First-year savings are $80,000.','Let’s show both figures to the board.']]],
['agency','Agency work','Client','Spot a change in scope and bring it up without derailing the call.',[
['revision','One more tiny change','Can we do one more round for free?','Signed scope','Two revision rounds included. Two delivered.','We’ve used both rounds. Want a quote for a third?','Yes. Could you price just the homepage edits?'],
['social','Just a few more sizes','Can you add the social versions?','Deliverables','One landscape master. Social cutdowns priced separately.','Which formats do you need so I can price the extra edits?','Just two vertical cuts for now.'],
['friday','Friday for which file?','We agreed on final files by Friday.','Earlier in the call','Friday for first draft. Final files after approval.','I have Friday for the draft. When can you review it?','Friday afternoon. Can we aim for final files on Tuesday?']]],
['executive','Leadership','Team lead','Use the transcript to pin down decisions, owners and deadlines.',[
['approved','Approved by whom?','Everyone signed off on the launch.','Earlier in the call','Legal still needs to review the terms.','Who has the written approval from legal?','I’ll check with legal and post it before we go live.'],
['owner','Who is “we”?','We’ll send the update next week.','Meeting notes','The board needs a named owner and a delivery date.','Who can send it, and which day should the board expect it?','I’ll send it on Tuesday morning.'],
['date','One date, two plans','We’re launching on the 15th.','Release plan','Internal pilot on the 15th. Public launch on the 29th.','Is the 15th still the pilot, or has the public date moved?','Still the pilot. The public date is the 29th.']]],
['english','Workplace English','Colleague','Try a shorter, clearer way to say what you mean on a call.',[
['pushback','Disagree without a fight','Can we finish everything by Friday?','Your notes','Friday is enough time for a draft, but not a final version.','I can share a draft on Friday. Would Monday work for the final?','Monday works if we can review the draft on Friday.'],
['repeat','When the call moves fast','Can you run point on the rollout?','Your notes','Check whether you would lead the rollout or help someone else.','Just to check, would you like me to lead the rollout?','Yes, please. I’ll handle the budget.'],
['clarify','What does “EOD” mean?','Can you get that to me by EOD?','Project notes','Two teams work in different time zones.','Do you mean the end of your day or mine?','Yours is fine. Thanks for checking.']]],
['real-estate','Real estate','Client','Check listing details against the source while talking to a client.',[
['parking','Is parking included?','The price includes parking, right?','Listing notes','One parking space available separately for $25,000.','The listing prices it separately at $25,000. Shall I confirm?','Yes, please ask for the total with parking.'],
['fees','The monthly cost','Does the monthly fee cover water?','Building summary','Water and trash included. Electricity billed separately.','It includes water and trash. Electricity is separate.','Can you send me that page?'],
['area','Where did 150 feet go?','Is all 1,200 square feet indoors?','Floor plan','Interior 1,050 sq ft. Terrace 150 sq ft.','The plan shows 1,050 inside and 150 on the terrace.','Thanks. Can we check the room dimensions too?']]]
]
const ads=groups.flatMap(([slug,label,role,pitch,items],i)=>items.map(([id,hook,quote,source,note,reply,outcome],j)=>{
 const code=slug.replaceAll('-','_')+'_'+id, route='/try/'+slug+'/'+id+'.html', format=['motion','call','notes'][j];
 const url='https://trygoodpoint.com'+route+'?utm_source=meta&utm_medium=paid_social&utm_campaign=gp_use_cases_01&utm_term='+slug+'&utm_content='+code;
 return {slug,label,role,pitch,i,j,id,hook,quote,source,note,reply,outcome,code,route,format,url,actor:(i+1+j)%3,
 primary:'“'+quote+'” '+pitch+' Choose a reply in this free Good Point simulation. No sign-up or mic needed.',
 headline:hook,description:'Try a sample call in your browser.',cta:'Learn More'}
}))
module.exports=ads
