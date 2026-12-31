// Original fictional cases. Spend and benefits in CAD millions.
// Delivery effects are ordered like the three indicators for each mission.
const metric=(name,short,start,goal,unit,description)=>({name,short,start,goal,unit,description})
const move=(name,detail,cost,delta,why)=>({name,detail,cost,delta,why})
const stage=(phase,title,brief,signal,choices)=>({phase,title,brief,signal,choices})
export const missions=[
 {
 id:'insurance',short:'Insurance',name:'Digital insurance',role:'Lead business analyst',icon:'shieldCheck',
 brief:'Launch a digital home claim without making people tell the same story twice.',art:'An insurance adviser records storm damage outside a Canadian home.',
 budget:34,refs:['resilience','technology'],units:['Journey design','File checks','Client support'],
 metrics:[
  metric('Digital completion','Completion',39,76,'%','Share of eligible home claims submitted online without an assisted restart.'),
  metric('Complete files','File quality',63,86,'%','Share arriving with the evidence an adjuster needs on the first review.'),
  metric('Customer trust','Trust',66,81,'pts','Fictional index of confidence in the claims process, out of 100.')
 ],
 focus:[5,4,4],hint:'An accessible upload path can preserve trust and reduce work for adjusters after the next storm.',
 stages:[
  stage('Discovery','A claim at the kitchen table','After a storm, a family starts a claim on a phone. The homeowner cannot finish the form and the call centre asks for the same information again. Where does the first sprint go?',
    'A failed handoff counts as an assisted restart. Watch digital completion and first-pass file quality together.',[
    move('Build a short intake','Take a few details and collect proof later.',6,[16,-2,1],'More claims start online. Adjusters spend time collecting omitted evidence.'),
    move('Map the handoff','Agree on one record with agents and adjusters.',9,[9,8,3],'A shared record keeps the account history available at the next touchpoint.'),
    move('Design with claimants','Test plain language and assistive technology.',7,[6,4,9],'Testing with users catches instructions that made sense only to the delivery team.')
  ]),
  stage('Acceptance testing','The missing photograph','An adjuster can open a claim, but a low-bandwidth upload drops a photograph without warning. The product owner needs a release recommendation.',
    'A successful upload on the happy path does not prove a claim can survive an interruption.',[
    move('Pilot with a callback','Call the first cohort if evidence is missing.',6,[6,1,6],'A small pilot limits exposure. Callback staff absorb missing files for now.'),
    move('Ship a desktop route','Launch the tested route and defer mobile fixes.',5,[10,2,-3],'The desktop route goes live quickly. Phone-only claimants still need an agent.'),
    move('Add recovery tests','Save progress and verify interrupted uploads.',11,[9,11,3],'A retry now preserves the attachment and returns a receipt. Release takes longer.')
  ]),
  stage('Launch','Another storm is coming','The forecast moves up two days. Marketing can invite every policyholder today, while operations wants regional launch limits. Choose a rollout.',
    'Demand tests the handoff chosen in discovery. A larger cohort magnifies missing information.',[
    move('Open nationwide','Move eligible customers online this week.',10,[17,0,0],'The expanded audience lifts volume and gives the adjusters little slack.'),
    move('Release in waves','Expand only after each service check.',8,[10,6,3],'A controlled release leaves capacity to resolve early exceptions.'),
    move('Keep assisted intake','Put a callback team alongside the mobile flow.',7,[5,3,9],'Advisers can finish a difficult claim without asking for every detail again.')
  ]),
  stage('Service review','Which finish line counts?','Submitted forms are up. Some households still wait days for the first decision. Choose the last investment before handing the service to operations.',
    'A complete file is useful only if the next team can act on it. Previous upload tests matter now.',[
    move('Automate routing','Send complete files straight to an adjuster.',9,[11,6,1],'Straight-through routing removes queue time on complete cases.'),
    move('Coach the front line','Review failed submissions with service staff.',5,[4,7,6],'Front-line coaching stops common submission errors at their source.'),
    move('Add status updates','Give clients a timeline and one case owner.',7,[7,2,9],'A named owner reduces repeat calls and improves confidence while a file is open.')
  ])
 ]
 },
 {
 id:'ai',short:'AI',name:'AI strategy',role:'AI portfolio lead',icon:'sparkles',
 brief:'Turn an AI pilot into verified annual value with people willing to use it.',art:'Two analysts review a decision tree in a sunlit city office.',
 budget:72,refs:['models','speech'],units:['Value tracking','Validation','Adoption'],
 metrics:[
  metric('Annual value','Value',5,50,'$M','Annualized net benefit in CAD millions after recurring costs, excluding the one-time delivery budget. Time saved counts only if capacity is put to use.'),
  metric('Review coverage','Review',50,80,'%','Share of material model uses with independent review and monitoring in place.'),
  metric('Active use','Usage',29,61,'%','Eligible staff using a reviewed feature each week. Access alone does not count.')
 ],
 focus:[6,5,5],hint:'A pilot can show high adoption while creating little usable capacity. Prove how the time is redeployed.',
 stages:[
  stage('Prioritization','Which pilot deserves funding?','Three teams want the same engineers. One has measured the cost of handling claims. Another wants a general assistant. A third needs help reviewing policy changes.',
   'The large opportunity on a pitch slide depends on how much work people can actually stop doing.',[
    move('Assist claims review','Summarize evidence for an adjuster to check.',18,[15,4,8],'A defined queue gives you a measurable baseline. The adjuster retains final authority.'),
    move('Offer a staff assistant','Open a general drafting tool to more teams.',13,[7,1,17],'Trial use spreads quickly. Teams must still show where saved minutes go.'),
    move('Start with policy search','Cite the underlying rule in each draft answer.',15,[8,13,5],'A narrower scope makes missing or outdated sources easier to catch.')
  ]),
  stage('Value measurement','Where did the minutes go?','Staff report shorter handling times. The service budget and queue have barely moved. Finance needs a defensible value figure before the next funding gate.',
    'The same saved hour cannot count as lower costs and extra service at the same time.',[
    move('Redeploy to the backlog','Measure completed cases against a comparison team.',18,[16,5,5],'The backlog falls against a comparable queue, giving Finance evidence of useful output.'),
    move('Test on one team','Run a small controlled trial with error sampling.',11,[6,12,4],'A matched sample spots differences in case mix. Fewer teams benefit this quarter.'),
    move('Expand guided practice','Train a second team and measure repeat usage.',14,[8,4,13],'Repeat use grows. A larger test group exposes the cost of supervision.')
  ]),
  stage('Governance','The rule changed overnight','A policy update makes one response obsolete. The tool still repeats it. Decide what happens before the next shift starts.',
    'OSFI’s revised E-23 guideline takes effect May 1, 2027. Model owners need to know which workflows rely on a given model.',[
    move('Freeze the affected use','Retest the changed policy with an independent team.',15,[1,18,2],'The affected feature pauses, and the team can trace each policy version.'),
    move('Route exceptions to staff','Require a human on uncertain cases and sample the rest.',21,[12,11,7],'Reviewers intercept questionable answers, adding a recurring cost to each case.'),
    move('Limit the workflow','Keep drafting and remove decision support.',9,[8,5,9],'A narrower feature set reduces staff friction, though controls still need monitoring.')
  ]),
  stage('Scale','The second business line','A second division wants the tool. Its documents, staff incentives and service targets differ. Choose how to expand.',
    'Evidence from the pilot determines how much of the claimed annual benefit survives at scale.',[
    move('Build a shared service','Fund a common gateway, logging and local controls.',25,[18,10,4],'Common controls make the second launch easier to audit, but cost more up front.'),
    move('Train local champions','Pair team leads with model owners for launch.',13,[10,4,14],'Local coaches adapt the workflow to the new team’s day-to-day cases.'),
    move('Deepen the first pilot','Improve the original workflow before expanding.',9,[13,7,1],'The first team clears harder cases while the second division waits.')
  ])
 ]
 },
 {
 id:'people',short:'People',name:'People & HR',role:'People strategy lead',icon:'users',
 brief:'Fill critical roles while protecting service capacity and employee trust.',art:'Colleagues share notes in a workshop in a bright atrium.',
 budget:42,refs:['resilience','milestones'],units:['Skills coaching','Shift cover','Listening'],
 metrics:[
  metric('Ready successors','Readiness',37,74,'%','Critical roles with a trained successor who has passed a practical assessment.'),
  metric('Service coverage','Coverage',69,91,'%','Share of shifts with all required skills present, including backfill during training.'),
  metric('Employee trust','Trust',61,81,'pts','Fictional employee confidence index, out of 100. Aggregate team decisions only.')
 ],
 focus:[5,4,5],hint:'Participation is easy to count. A shift covered without escalation is stronger evidence that a skill has transferred.',
 stages:[
  stage('Workforce planning','Two jobs, one backup','Two operations teams name the same specialist as their only backup. The people committee wants proof that both can work through a busy week.',
   'A name on two succession plans can hide a single point of failure. No employee-level assessment is required.',[
    move('Map skills by shift','Identify critical tasks and test who can cover them.',8,[9,7,3],'The skills map identifies gaps that headcount totals concealed.'),
    move('Hire experienced cover','Bring in qualified temporary staff.',14,[4,15,-1],'Coverage rises immediately. The teams still depend on outside help.'),
    move('Open internal placements','Invite volunteers to rotate across both teams.',7,[12,-1,8],'Rotations expand the pipeline but take experienced staff away from live queues.')
  ]),
  stage('Learning design','The time nobody has','Managers support retraining until they see the next roster. Protect time for learning or preserve front-line coverage.',
    'If nobody can leave the queue, training seats will not turn into new skills.',[
    move('Protect practice time','Buy backfill and run coached simulations.',13,[14,3,6],'Backfill protects practice time and makes errors safe to discuss.'),
    move('Use peer shadowing','Pair learners with experienced staff on live work.',7,[10,6,2],'Learning fits the roster. Review quality depends on the coach’s workload.'),
    move('Cover peak periods first','Move training into the next quiet window.',5,[3,12,1],'The immediate queue recovers while the skills gap stays open.')
  ]),
  stage('Manager support','The empty middle shift','A pulse survey points to overload among supervisors. Service still looks fine because the same few people keep stepping in. How will you respond?',
    'Today’s visible service level can conceal a future succession risk.',[
    move('Add relief supervisors','Rotate trained leaders through busy shifts.',12,[7,12,2],'Relief lets experienced supervisors return to coaching.'),
    move('Redesign the handoff','Give teams time to simplify approvals together.',9,[8,5,10],'Fewer approvals reduce rework. Staff can see which feedback changed the process.'),
    move('Run open office hours','Give staff weekly access to decision makers.',5,[4,1,13],'Feedback reaches leaders quickly, though coverage still depends on the same roster.')
  ]),
  stage('Succession review','Can the backup run the shift?','The people committee wants evidence before signing off. Completion certificates are plentiful. The next service incident will test practical readiness.',
    'The technology team will inherit your skill coverage when it rehearses a recovery.',[
    move('Run a live rotation','Let successors lead a shift with support nearby.',12,[14,6,4],'A real shift exposes escalation gaps before the next incident.'),
    move('Move ready staff','Fill urgent vacancies through internal mobility.',9,[7,11,2],'Teams fill immediate gaps while leaving fewer staff for development.'),
    move('Run tabletop exercises','Test decisions in small coached groups.',6,[8,2,8],'A short exercise checks judgement with little interruption to service.')
  ])
 ]
 },
 {
 id:'technology',short:'Tech',name:'Technology',role:'Technology strategy lead',icon:'network',
 brief:'Modernize payments and prove that a critical service can recover under pressure.',art:'Engineers inspect a modern data centre at dusk.',
 budget:100,refs:['technology','resilience','milestones'],units:['Migration','Recovery drills','Service desk'],
 metrics:[
  metric('Legacy work retired','Retired',28,69,'%','Share of old payment workloads fully retired after data reconciliation. Parallel systems still in use do not count.'),
  metric('Recovery tests passed','Recovery',49,84,'%','Critical service scenarios restored within the bank’s own disruption tolerance.'),
  metric('Service confidence','Confidence',69,86,'pts','Fictional confidence index for business teams that depend on the payment service.')
 ],
 focus:[6,5,4],hint:'A project can be on schedule while a critical dependency is still untested. Make the funding decision depend on service outcomes.',
 stages:[
  stage('Capital planning','The dependency nobody owns','The payments programme has a delivery date. A shared identity service still lacks a recovery owner. Which investment gets funded first?',
   'OSFI’s E-21 framework asks institutions to identify dependencies across critical operations.',[
    move('Map the critical path','Assign service owners and disruption tolerances.',18,[5,14,4],'A named owner identifies which teams must join a realistic test.'),
    move('Move the first workloads','Retire a batch of low-risk legacy services.',20,[17,3,2],'The first services move quickly. Shared dependencies still need a coordinated test.'),
    move('Improve service visibility','Create one incident view for business teams.',14,[4,6,10],'One service view makes disruption visible even when individual systems appear healthy.')
  ]),
  stage('Delivery model','Two systems on the payroll','The old and new payment systems are running together. Finance sees duplicate costs. Operations values the fallback. Choose a migration rule.',
   'A migration creates durable savings only when the old workload can be switched off.',[
    move('Move by client cohort','Reconcile one group at a time before retirement.',26,[12,9,3],'Cohort checks find reconciliation errors before the next transfer.'),
    move('Accelerate retirement','Move the easiest payment types in one cutover.',17,[19,-1,-2],'More old jobs stop running. Less rehearsal time leaves fewer fallback options.'),
    move('Keep parallel processing','Use the duplicate system for a recovery drill.',28,[3,17,6],'Parallel processing improves confidence in the fallback but delays cost savings.')
  ]),
  stage('Operational resilience','A provider misses its window','A critical supplier misses a recovery test. Payroll is due tomorrow. Decide how to rehearse the next interruption.',
    'B-13 covers recovery testing with critical third parties. The next exercise will include a disruption outside the bank.',[
    move('Run an end-to-end drill','Test the supplier, operations and client updates together.',32,[5,18,5],'The drill finds a handoff delay the supplier’s own test missed.'),
    move('Move to a second route','Shift a portion of traffic to an alternate provider.',25,[13,8,1],'Another route reduces concentration. It introduces a new reconciliation task.'),
    move('Rehearse manual service','Practice priority payments and client updates.',12,[3,6,11],'The service desk can explain the interruption. Manual processing has a volume limit.')
  ]),
  stage('Board review','What would you defend?','The board wants a funding recommendation before the next peak. A final outage exercise will test the decisions you made along the way.',
    'By September 1, 2027, OSFI expects scenario testing of all critical operations under E-21. Your score is a fictional game measure.',[
    move('Fund a staged cutover','Retire reconciled workloads with rollback support.',28,[15,8,5],'A staged plan releases capacity as each workload passes its exit criteria.'),
    move('Strengthen the fallback','Rehearse the highest-impact failure again.',19,[6,13,4],'The fallback gets faster, but additional systems must stay online.'),
    move('Simplify service ownership','Close duplicate handoffs and publish service commitments.',14,[9,4,10],'Clear ownership improves the client response during a difficult recovery.')
  ])
 ]
 }
]
