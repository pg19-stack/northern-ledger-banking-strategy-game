// Small, independent exercises with invented inputs. No live data or player text.
const slider=(label,max,step,start,suffix='')=>({label,max,step,start,suffix})
const measure=(label,reading,limit,ok)=>({label,reading,limit,ok})
const money=n=>(n<0?'−':'')+'$'+Math.abs(n).toFixed(1)+'M'
export const exercises={
 insurance:{
  title:'Can a claim survive a dropped signal?',link:'Test the upload',icon:'phone',
  brief:'In a test of 1,000 mobile claims, 240 uploads stop midway. A successful retry completes the claim online. A callback can rescue one remaining file, but counts as assisted service.',
  rules:'Every 10 percentage points of retry coverage costs 8 testing hours. Reserve 15 minutes per callback, even if the slot goes unused.',
  inputs:[slider('Interrupted uploads recovered online',100,10,40,'%'),slider('Callback slots reserved',240,12,72)],
  calculate(retry,slots){
   const saved=Math.round(240*retry/100),digital=760+saved,left=Math.max(0,240-saved-slots),hours=retry*8/10+slots/4
   return [
    measure('Digital completions',digital+'/1,000','At least 900',digital>=900),
    measure('Unresolved files',left,'12 or fewer',left<=12),
    measure('Team hours',hours+' h','76 h or less',hours<=76)
   ]
  },
  lesson:'Set separate acceptance criteria for a digital finish and a complete file. A callback salvages a claim, but it cannot fix the online experience.'
 },
 ai:{
  title:'What are nine minutes worth?',link:'Test AI value',icon:'tune',
  brief:'Eight million tasks a year could each save nine minutes at $60 an hour. That makes $72M of potential capacity. Finance will count only time moved into productive work.',
  rules:'Deduct $8M in annual platform costs and two minutes per sampled task at the same hourly rate. The operations team needs 15% of saved time available for demand spikes.',
  inputs:[slider('Saved time put to use',100,5,50,'%'),slider('Tasks sampled for review',100,5,10,'%')],
  calculate(used,sample){
   const net=72*used/100-8-16*sample/100
   return [
    measure('Net annual value',money(net),'At least $45M',net>=45),
    measure('Review sample',sample+'%','At least 20%',sample>=20),
    measure('Spare capacity',(100-used)+'%','At least 15%',used<=85)
   ]
  },
  lesson:'Count each released hour once. The cost of a review and the value of a capacity buffer belong in the investment decision.'
 },
 people:{
  title:'Can you cover the learning shifts?',link:'Plan the roster',icon:'users',
  brief:'The roster has trained cover for 290 of 300 shifts. Every four protected practice shifts prepare one backup for assessment. Each practice shift takes someone off the live roster.',
  rules:'Each replacement shift costs $800. A replacement can cover one open shift. Coverage cannot exceed the 300 shifts required.',
  inputs:[slider('Protected practice shifts',60,4,24),slider('Replacement shifts',48,4,16)],
  calculate(training,backfill){
   const ready=training/4,covered=Math.min(300,290-training+backfill),cost=backfill*800
   return [
    measure('Backups to assess',ready,'At least 9',ready>=9),
    measure('Shifts covered',covered+'/300','At least 279',covered>=279),
    measure('Replacement cost','$'+cost.toLocaleString('en-CA'),'Up to $28,000',cost<=28000)
   ]
  },
  lesson:'Budget for protected learning and for the people who cover the queue. A training seat has little value if the employee cannot leave a shift.'
 },
 technology:{
  title:'Can payroll recover in two hours?',link:'Run a drill',icon:'activity',
  brief:'A payment outage takes 60 minutes to detect, 95 to restore and 20 to reconcile. The bank has set a two-hour tolerance for the whole service, including reconciliation.',
  rules:'A monitoring sprint costs $2M and saves ten minutes of detection time. Each supplier rehearsal costs $3M and cuts restoration by twelve minutes. Fund at least three rehearsals.',
  inputs:[slider('Monitoring sprints',5,1,1),slider('Supplier rehearsals',5,1,2)],
  calculate(sprints,tests){
   const minutes=60-10*sprints+95-12*tests+20,cost=2*sprints+3*tests
   return [
    measure('Total recovery time',minutes+' min','120 min or less',minutes<=120),
    measure('Joint rehearsals',tests,'At least 3',tests>=3),
    measure('Delivery cost','$'+cost+'M','Up to $14M',cost<=14)
   ]
  },
  lesson:'Start the clock at disruption and stop it when the business can use reconciled payments. Restoring a single component is only part of recovery.'
 }
}
export function results(exercise,inputs){
 const rows=exercise.calculate(...inputs)
 const n=rows.filter(r=>r.ok).length
 return `<div class="work-result" role="status" aria-live="polite" aria-atomic="true">
  <div class="work-indicators">${rows.map(r=>`<div class="${r.ok?'achieved':'open'}"><span>${r.label}</span><strong>${r.reading}</strong><small>${r.ok?'✓ Met':'○ Open'} · ${r.limit}</small></div>`).join('')}</div>
  <div class="work-feedback ${n===3?'complete':''}"><strong>${n===3?'All three conditions met':n+' of 3 conditions met'}</strong><p>${n===3?exercise.lesson:'Adjust both controls to satisfy the three conditions at the same time.'}</p></div>
 </div>`
}
export function worksheet(exercise,inputs){
 return `<p>${exercise.brief}</p><p class="fine">${exercise.rules}</p>
  <div class="work-controls">${exercise.inputs.map((s,i)=>`<div>
    <label for="range-${i}">${s.label}</label><strong data-reading="${i}">${inputs[i]}${s.suffix}</strong>
    <input id="range-${i}" type="range" min="0" max="${s.max}" step="${s.step}" value="${inputs[i]}" data-slider="${i}" aria-valuetext="${inputs[i]}${s.suffix}">
  </div>`).join('')}</div>
  ${results(exercise,inputs)}
  <p class="fine">Optional practice with invented figures. This exercise leaves your mission budget and score unchanged.</p>`
}
