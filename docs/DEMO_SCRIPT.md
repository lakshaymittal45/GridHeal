# Six-minute demonstration

Before class, start the two services, open the local site, select Simulator and reset. Keep the recorded screenshots available if the projector lacks WebGL.

## 0:00–0:40 · Introduce the question
“Can a healthy hospital regain power before a damaged feeder is repaired? In this synthetic network one trip interrupts 389 accounts. I will test whether a second supply route can carry the interrupted load.”
Show the landing page and launch the simulator.

## 0:40–1:30 · Establish the reference
Orbit the city and select the hospital label. Read the 0.54 MW demand. Select FA1 and explain the branch current. Show 5.05 MW of total demand and 0.55 MW of PV. Open Topology and identify X1 and X2 as normally open.

## 1:30–2:30 · Trip and isolate
Return to Simulator. Set Auto, Feeder outage, FA1, 600 s duration, 0 s delay and 1×. Press Inject fault and immediately pause. If timing is tight use the timeline after the run.
“FA1 is already open because local protection trips immediately. The event gives us the zone. The dark districts account for 2.68 MW.”
Advance to second 2. Point out Isolated and the lockout. The phase options use the same simplified trip representation.

## 2:30–3:30 · Verify the alternate path
Step to seconds 3 and 4. “The graph screen rejects cycles and lost supply. The remaining plans need an AC solution within voltage and thermal limits.”
Step to second 5. Trace cyan X1 and red FA1. Open Analytics and find the X2 rejection at LA. Explain the 0.9604 pu minimum and the rise to 79.18 kW losses.

## 3:30–4:25 · Show a deliberately constrained result
Choose Scenarios and run Limited backup capacity. After Partial appears, show the hospital and inspect the remaining offline buses in Analytics.
“The 3.25 MVA backup cannot carry everyone. Opening FA2 restores just the hospital. One account represents all affected critical demand here.”

## 4:25–5:30 · Compare
Return to Simulator. Reset. Choose Compare, FA1, 120 s assumed operator delay, 600 s duration and 0 s communication delay. Inject, wait for Restored and open Compare results.
“The same electrical plan takes effect after five seconds automatically and after 121 seconds with this dispatch assumption. The calculated energy shortfalls are 3.72 and 90.08 kWh. Changing the assumption changes the benefit.”

## 5:30–6:00 · Close
Export the results JSON from Analytics. Show the recorded switch audit and reset. “Service restoration precedes physical repair. A route is useful only if a healthy source can serve it within limits. This is an educational model with no link to field equipment.”
