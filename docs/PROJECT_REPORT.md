# GridHeal
## Interactive 3D Self-Healing Smart Grid Simulator
An intelligent web-based digital twin for fault detection, isolation and service restoration in electrical distribution networks
![Figure 1. GridHeal control centre under normal supply.](screenshots/normal.png)
Punjab Engineering College, Chandigarh
Department of Electrical Engineering
Smart Grid Technologies · EEE1009
Student name ____________________     Student ID ______________
Faculty supervisor ___________________________________________
Academic session ____________________
---
# Certificate and declaration
## Certificate template
For completion by the authorized supervisor after evaluation.
This is to certify that ____________________, student ID ____________________, has submitted the project entitled “GridHeal – Interactive 3D Self-Healing Smart Grid Simulator” for Smart Grid Technologies (EEE1009), Department of Electrical Engineering, Punjab Engineering College, Chandigarh, during the academic session ____________________.
Supervisor name and designation __________________________________
Signature _______________________      Date _______________________
Remarks _____________________________________________________
## Student declaration template
To be signed only after reviewing the implementation, the numerical evidence and the applicable academic rules.
I, ____________________, declare that this submission accurately describes my contribution. I have identified the software libraries, external references, assistance and automated tools used in the work. I understand the assumptions of the educational simulation and can reproduce and explain the results.
Contribution and tool disclosure ___________________________________
________________________________________________________________
Student signature ____________________      Date ____________________
---
# Acknowledgement and abstract
## Acknowledgement
This project draws on the Smart Grid Technologies curriculum at Punjab Engineering College, Chandigarh. The open-source communities behind pandapower, NetworkX, Python, React and Three.js made it possible to connect an electrical engineering experiment to a visual classroom demonstration. The public technical resources listed in the references provided the basis for evaluating the design.
## Abstract
A distribution feeder can disconnect several healthy consumer groups when protection removes one damaged section. GridHeal studies how much of that interrupted demand can return through normally open ties. A 15-bus synthetic distribution system supplies eleven customer groups from two 33/11 kV transformers. The experiment couples graph screening with balanced AC power flow and exposes the resulting bus and branch states through interactive city and single-line views.
Opening the north feeder head interrupted 389 model customers representing 2.68 MW. A transfer through X1 restored the full group in five simulated seconds. Network losses increased from 42.79 to 79.18 kW. When the alternate transformer rating was reduced to 3.25 MVA, a sectionalizing operation retained supply to the hospital while 2.14 MW remained disconnected.
A matched comparison assigned a hypothetical 120-second operator dispatch delay. Energy not supplied was 90.08 kWh with that assumption and 3.72 kWh with automatic operation. Both results depend on the imposed clock and fixed demand. The application demonstrates constrained restoration decisions and distinguishes service continuity from equipment repair.
Keywords — distribution automation, FLISR, radiality, balanced power flow, educational digital twin.
---
# Table of contents
|Section|Page|
|---|---|
|Certificate and declaration|2|
|Acknowledgement and abstract|3|
|Figures, tables and abbreviations|5|
|1   Introduction|6|
|2   Literature review|7|
|3   Electrical engineering fundamentals|9|
|4   System design and architecture|12|
|5   Methodology and algorithms|15|
|6   Implementation|18|
|7   Testing and results|20|
|8   Course syllabus mapping|26|
|9   Limitations and future scope|27|
|10   Conclusion|28|
|References|29|
|Appendix A   Electrical data|30|
|Appendix B   API reference|31|
|Appendix C   Installation and reproduction|32|
|Appendix D   Additional screens and evidence|33|
The page references follow the supplied PDF. Editing the report may change pagination.
---
# Figures, tables and abbreviations
## List of figures
1. Normal control centre, p. 1   •   2. Architecture, p. 12
3. Components, p. 13   •   4. Use cases, p. 13
5. Sequence, p. 14   •   6. Decision flow, p. 16
7. Component inspection, p. 18   •   8. Single-line comparison, p. 21
9. Detected fault, p. 22   •   10. Isolation, p. 22
11. Transfer, p. 23   •   12. Electrical profiles, p. 24
13. Outcome comparison, p. 25   •   14. Single line, p. 33
15. Analytics, p. 33
## List of tables
1. Verification matrix, p. 20   •   2. Scenario results, p. 21
3. Switching log, p. 23   •   4. Comparison, p. 25
5. Course links, p. 26   •   6. Configured buses, p. 30
7. API resources, p. 31
## Abbreviations
AC — alternating current. API — application programming interface. DER — distributed energy resource. ENS — energy not supplied. FLISR — fault location, isolation and service restoration. IED — intelligent electronic device. LV — low voltage. MV — medium voltage. PQ — specified active and reactive power. PV — photovoltaic. REST — representational state transfer. SAIDI — system average interruption duration index. SAIFI — system average interruption frequency index. SCADA — supervisory control and data acquisition. UML — unified modeling language. pu — per unit.
---
# 1   Introduction
## 1.1   Motivation and problem
A conventional radial feeder provides a clear path from the substation to each customer. When protection interrupts a section near the head of the feeder, many downstream loads lose that path even if their own equipment is healthy. A field crew may need to inspect the route and coordinate several switching actions. Monitoring, communications and remotely controlled apparatus allow a modern distribution system to separate some of these decisions from physical repair [1], [2].
GridHeal asks a specific question. After a known branch trips, which healthy districts can be supplied through an alternate route without violating steady-state operating limits? The hospital gives this question a practical consequence. Supplying many residential connections may compete with serving one critical customer.
## 1.2   Objectives
The first objective is to translate a distribution model into an interactive city in which an operator can trace the effect of a trip. The second is to distinguish a connected graph from an electrically feasible transfer. The third is to compare service continuity for identical physical conditions under different switching schedules.
The experiment records interruptions, active load recovered, voltage, equipment utilization, losses and calculation time. A repeatable initial state permits an instructor to change one assumption at a time. A successful demonstration includes an unsuccessful transfer when both feeders have lost their supply.
## 1.3   Scope
The model represents a synthetic service area and a single utility reference. District demand and line lengths are illustrative design values. The study covers steady operating points before and after discrete switching events. It excludes transient protection studies, live telemetry and control of physical equipment.
---
# 2   Literature review
## 2.1   Distribution automation
The U.S. Department of Energy describes applications of fault location, isolation and service restoration in distribution automation projects [1]. A central distinction is between locating damage, isolating the affected section and returning service to healthy loads. Returning customers to service can precede the completion of repairs. This distinction motivates two separate indicators in GridHeal, one for the branch lockout and another for the number of disconnected customers.
## 2.2   Monitoring and protective devices
SCADA provides a supervisory view of device states and measurements. An intelligent electronic device can acquire local quantities and execute protection functions. A field system must resolve the order of observations, validate switch indications and handle uncertainty in the location of a disturbance. GridHeal simplifies that chain by supplying a branch identifier with the simulated event. Its search evaluates the resulting topology, with the event identifier treated as known.
The NIST interoperability framework describes a smart grid through interacting domains and information exchanges [2]. A lesson for a teaching application is to give separate meanings to a requested operation, an accepted network configuration and a displayed measurement. The software preserves this distinction by validating an operation at the server before publishing its new state.
## 2.3   Limits of a visual demonstration
A moving flow marker alone cannot establish the amount of power delivered. A convincing teaching example requires an explicit source, a load model and numerical checks. Opening both feeder heads provides a useful negative control because the graph still contains ties while neither tie has an energized feeder to draw from.
---
# 2.4   Reconfiguration and digital twins
## Reconfiguration as a constrained decision
Baran and Wu examined distribution network reconfiguration for loss reduction and load balancing [3]. Their work motivates treating switch positions as decision variables that alter branch currents and network losses. The primary objective here is different. GridHeal first maximizes service to prioritized groups and then compares switching effort and real losses when earlier criteria tie.
A short path may include an undersized transformer. A longer route can produce excessive voltage drop at the last LV bus. A graph search alone cannot settle those questions. The model therefore retains the calculated rejection reasons for each candidate that reaches the AC solver.
## Simulation platforms
The pandapower paper describes an open Python environment for electrical network modelling and analysis [4]. Its element tables support a compact mapping from named buses, lines, transformers and generators to numerical results. The balanced AC formulation and initialization options are documented in [5]. NetworkX provides the complementary graph operations required for reachability and cycle checks [6].
A general power-system package supports broader studies than this project. The educational advantage of the smaller interface is that a student can relate a rejected numerical result directly to a visible customer group. For example, the X2-only trial in the north feeder experiment fails at LA even though the graph connects the load to the utility.
## Digital twin interpretation
The visual city and numerical network share identifiers and update together. This is a digital representation of a simulated asset population. An operational twin would additionally require field calibration, measurement validation, asset lifecycle management and explicit handling of stale or unavailable data.
---
# 3   Electrical engineering fundamentals
## 3.1   Buses, branches and radial operation
A bus represents a common electrical node with a specified nominal voltage. A feeder connects groups of buses through line sections. Transformers change the nominal voltage and contribute series impedance. In the normal configuration the reference bus G supplies the north and south feeders through TA and TB. Transformers DA and DB supply LV load groups.
An open tie permits the operator to change the supply route. Closing it between two already connected nodes creates a cycle. For a graph containing c connected components and no cycles, the number of closed branches satisfies
**m = n − c.     (1)**
The initial graph has 15 buses, 14 closed branches and one connected component. Opening FA1 produces two components. Closing X1 reconnects them. A second tie closure without additional sectionalizing would produce a loop. The model checks for cycles directly, since merely counting branches without testing connectivity can hide a cycle in one component.
## 3.2   Active and reactive quantities
For a balanced three-phase load supplied at line-to-line RMS voltage V and line current I, the complex power is
**S = P + jQ,     |S| = √3 V I,     pf = P / |S|.     (2)**
The 0.54 MW hospital uses Q = 0.32P = 0.1728 MVAr. Its apparent demand is about 0.567 MVA, equivalent to about 29.8 A at nominal 11 kV. This hand calculation describes local demand. The upstream branch can also carry other districts and network losses.
---
# 3.3   Voltage, loading and AC solution
## Per-unit representation
Each bus voltage magnitude is divided by the rated line-to-line voltage at that bus. This allows limits at different transformer levels to be compared on the same scale.
**vᵢ = |Vᵢ| / Vbase,ᵢ,     0.95 ≤ vᵢ ≤ 1.05.     (3)**
At 11 kV the chosen teaching band spans 10.45 to 11.55 kV. At 0.415 kV the corresponding range is 394.25 to 435.75 V. A disconnected bus is displayed at zero with an offline flag and excluded from the live voltage minimum.
## AC nodal balance
Given complex voltage phasors and the nodal admittance matrix Y, the injected complex power at bus i satisfies
**Sᵢ = Vᵢ conjugate(Σⱼ Yᵢⱼ Vⱼ).     (4)**
The slack source fixes the voltage reference and balances the net demand and losses. The iterative AC solve determines the other voltages and branch flows [4], [5]. In the interface, positive bus power means consumption. A negative value at G indicates utility injection. A branch uses signed power at the named sending terminal.
## Capacity constraints
Line utilization compares current against the assigned thermal rating. Transformer utilization uses pandapower’s current-based loading convention. The acceptance threshold is 100% for each. A non-convergent trial has no verified operating point and cannot be approved. The voltage band and ratings are study inputs and do not constitute a utility operating standard.
---
# 3.4   Protection, DER and reliability
## Fault representation
A single line-to-ground event involves one phase and ground. A line-to-line event connects two phases. A double line-to-ground fault includes a ground path, while an ideal symmetrical three-phase fault affects all phases equally. Sequence impedances, transformer connections and grounding details would be needed for a fault-specific study. The phase selectors in this application all invoke the same sectional outage abstraction.
A breaker interrupts current. A sectionalizing action divides a feeder into supply zones. A tie can supply healthy equipment after lockout. The software represents branch switching through service flags. It does not calculate relay grading or arc interruption.
## Distributed generation
The solar farm injects 0.55 MW at A5 under the baseline assumption. Its output offsets some upstream current. When disconnected from the source the PV plant supplies no island. The battery station represents a fixed charging and auxiliary load. No independent voltage reference or storage schedule is assigned to it.
## Interruption accounting
For interval length Δt in seconds, disconnected demand D in MW, interrupted customer count Noff and total N, the simulator accumulates
**ENS (kWh) = Σ D Δt / 3.6.     (5)**
**SAIDI (min) = Σ Noff Δt / (60 N).     (6)**
**SAIFI = Σ newly interrupted customers / N.     (7)**
These classroom indices count even short simulated interruptions over one run. Utility reporting conventions and annual observation periods are outside the experiment. An already-offline group is counted again only if its supply returns and is subsequently lost.
---
# 4   System design and architecture
## 4.1   Data flow and authority
![Figure 2. Command path and return path for electrical state.](diagrams/architecture.png)
A browser action becomes an HTTP request with a typed body. The server validates its parameters, changes the simulated configuration and publishes a complete versioned snapshot. The urban scene and single-line drawing both read the same arrays. A chart uses the solved result in the snapshot instead of generating a separate trend.
The network object owns the pandapower element tables. A controller stores the accepted switch set, fault lockouts, elapsed time and counters. A trial may update the solver’s working tables. Only the result paired with the winning switch set is published. Every subsequent solve writes all branch service flags again.
## 4.2   Concurrency boundary
One server process owns one classroom experiment. Synchronous state transitions execute serially on the event loop. This prevents two commands from interleaving a partial network update. The trade-off is that a large candidate search delays other messages. Multiple independent server workers would each create a separate simulation and are outside this design.
---
# 4.3   Components and use cases
![Figure 3. Software component dependencies and result paths.](diagrams/components.png)
The configuration provides both electrical data and city coordinates. The search module evaluates a working model and returns a proposal. The controller decides when to apply that proposal. Pydantic constrains command formats at the application boundary.
![Figure 4. Simplified UML use cases grouped by classroom role.](diagrams/usecase.png)
The arrows group typical user actions in order. All three roles share the same interface and require no account. A student can inspect a voltage while an evaluator follows the sequence of events in a second browser.
---
# 4.4   Sequence and visualization
![Figure 5. Simplified message sequence for a feeder trip.](diagrams/sequence.png)
## Simulation and delivery clocks
A simulation step represents one second. Starting the clock schedules repeated steps. Speed changes the target wait between steps. A WebSocket sends a snapshot when the revision changes. Clients can also receive a command response by HTTP. The client discards older revisions that arrive after a newer snapshot. Physical elapsed time depends on computation and rendering.
## Visual model
Each bus carries horizontal coordinates and a district name. The renderer creates a local block, a bus mast and equipment appropriate to that district. A branch refers to the identifiers of its two endpoints. A curved tube passes through a switching point. Active power at the sending terminal determines the direction of the moving marker.
The city emphasizes readability. Pole spacing and building heights are artistic dimensions, independent of line lengths used by the AC solver. A single-line drawing removes perspective and labels the operating quantities. Figure 8 shows the connectivity before and after transfer.
---
# 5   Methodology and algorithms
## 5.1   Initialization and event detection
The controller reads the bus and transformer configuration, builds the two feeder chains and creates both normally open ties. Demand is represented by constant P and Q. At 50 Hz the external grid holds G at 1.02 pu. A balanced Newton–Raphson solution starts from a flat initialization. The accepted baseline provides reference losses for each experiment.
A supplied fault includes the target equipment and a scenario label. For a trip event the controller immediately removes the identified branch from the closed set. This approximates a fast local protective operation. A second step confirms isolation after two seconds plus the configured communication delay. The confirmation does not cause a second interruption.
The overload experiment instead increases one downstream PQ demand by a factor of twelve. The selected feeder must actually exceed a limit or the command is rejected. Voltage and thermal violations appear in the issue list. The overloaded feeder opens at the isolation stage. The increased demand persists until repair, so the search must consider whether that high demand can be reconnected.
## 5.2   Disconnection and priorities
The set difference between the previously reachable buses and the new source component identifies newly interrupted districts. Customer counts give the number affected. Priority 5 denotes hospital service, 4 emergency service and 3 education. Priority 2 covers ordinary demand and priority 1 applies to the default industrial loads. Priority is editable in the JSON configuration.
Removing a branch from service disconnects its two ends electrically even if the remote bus later receives alternate supply. Every proposed closure is checked against the lockout set.
---
# 5.3   Candidate generation
![Figure 6. Decision flow including the no-transfer outcome.](diagrams/flow.png)
## Algorithm 1   Limited sectionalizing search
**Input   Closed set S, fault set F and reachable buses R(S).**
1. Enumerate nonempty subsets of the two ties. Skip blocked or redundant choices.
2. For each choice, try no cut and each single eligible cut in the disconnected region. Form candidate C from the proposed closures and cut.
3. Reject a cycle or failure to retain every previously energized bus. Require at least one newly reachable bus.
4. Solve AC power flow. Save convergence failures and all violated voltage or loading limits. Continue with the next trial on failure.
5. Score the feasible candidates. Retain the best switch set and its solved values together. If none qualifies, preserve the current arrangement.
For t ties and d possible single cuts, the candidate bound is (2ᵗ − 1)(d + 1). Graph checks scale with vertices and edges for each trial. The cost of the numerical solve depends on convergence. The method deliberately bounds the search and can miss plans requiring several independent cuts.
---
# 5.4   Objective and performance measures
## Ordered decision rule
Let H, E and U count newly supplied hospital, emergency and university buses. Let N be the number of recovered customers, W the sum of priority times configured MW over recovered buses, K the count of changed switch states and L the real network loss. Candidates are ordered lexicographically.
**Maximize (H, E, U, N, W, −K, −L).     (8)**
Every earlier term takes precedence over every later term. Thus a reduction in losses cannot justify dropping the only restored hospital when a feasible hospital transfer exists. A high priority also cannot authorize a voltage violation. The base demand used for W differs from the scaled operating demand in the peak experiment.
**F ∩ C = ∅,   R(S) ⊂ R(C),   loading ≤ 100%.     (9)**
The graph must also be a forest and satisfy equation (3) on live buses. The AC equations include branch losses. Switching is applied as one logical change after verification. Intermediate field switching transients are outside the study.
## Recovery measurement
**Restoration (%) = 100 × recovered MW / affected MW.     (10)**
The critical fraction uses only interrupted priority 4 and 5 loads. With no interrupted load the fraction is undefined. A separate ratio of customer counts would weight a residential district quite differently. Cumulative interruption seconds count intervals with any disconnected customers. For a partial transfer this counter continues to rise.
The search timer surrounds graph evaluation and AC trials using a monotonic performance counter. Simulated time advances through explicit stages and remains independent of this measurement.
---
# 6   Implementation
## 6.1   Browser and city
![Figure 7. Inspection of the hospital bus in the React interface.](screenshots/inspector.png)
Vite bundles the JavaScript application. React manages page selection and form settings. Zustand holds the authoritative snapshot received by the client, a short history of observed events and connection status. Axios issues commands. Recharts displays measurements in the analytics view. Tailwind utilities and custom styles control the layout, with Lucide icons and a Framer Motion entry transition.
React Three Fiber maps the scene to Three.js. Repeated windows, walls, trees and equipment use instance matrices and colors. Changing the energized set rebuilds the district batches. Motion of power-flow markers uses frame callbacks and does not request additional AC solutions.
A selected district resolves to a bus identifier. A selected breaker or wire resolves to the branch identifier. This convention lets an operator move between views while preserving the meaning of voltage, current and switch state. Eco quality reduces rendering resolution and shadow work.
---
# 6.2   Server implementation
## A small auditable search
The search in backend/app/restoration.py keeps its connectivity test separate from numerical acceptance. Two excerpts show the core operations.
```python
plan = (on | ties) - {cut}
try:
    live = net.connected(plan)
except ValueError:
    continue
if not old < live:
    continue
```
The strict set comparison requires a gain in reachable buses while preserving the original source component. The calculation uses a new Python set for each trial. A missing cut represented by None removes no branch.
```python
try:
    r = net.solve(plan, peak)
except ValueError as exc:
    note["reject"] = str(exc)
    continue
note["reject"] = ", ".join(r["issues"])
if r["issues"]:
    continue
```
## Interfaces and recovery
The FastAPI routes in backend/app/main.py expose typed commands and snapshots. A failed interlock returns HTTP 409. Invalid request fields normally return 422 and a missing component returns 404. The WebSocket supplies a fresh state on connection. The interface retries a lost connection and displays command errors.
Pandas exports event and bus tables. JSON export preserves branch results and the trial audit. The eight laboratory scenarios initialize independent runs so that a previous manual switch does not silently alter a comparison.
---
# 7   Testing and results
## 7.1   Verification protocol
Tests used Python 3.11 and Node.js 20 on Windows. The numerical runs were collected from the simulation controller with one-second steps through second 15. Each stage retained its first observed snapshot. The comparison used a full 600-second horizon. The browser exercise used a running Vite server and Uvicorn process.
Table 1. Verification matrix for the delivered model.
|Check|Evidence|Observed result|
|---|---|---|
|Normal AC solution|Pytest and run JSON|Converged within limits|
|Single and TA outage|Automatic search|Full load recovery|
|Two feeder trips|Reachability|No transfer|
|Peak demand|Initial limit alarm|Partial recovery|
|Limited TB rating|Priority check|Hospital recovered|
|Failed convergence|Injected solver exception|Trials rejected|
|Manual operation|Close X1 then X2|Second closure blocked|
|Fault lockout|Attempt FA1 closure|Rejected|
|API and socket|FastAPI TestClient|State update received|
|Browser selection|Chrome automation|Inspector opened|
The final backend suite passed 11 tests. Four Vitest checks passed for status rendering, missing values and stale revisions. The convergence test deliberately replaces the solver with a failing call. It verifies the failure path and does not demonstrate naturally occurring divergence.
Earlier checks exposed floating-point equality at 100%, a label-click propagation problem and empty-history handling. The implementation was corrected and the relevant tests rerun. The saved test output includes a test-client deprecation warning.
---
# 7.2   Scenario outcomes
![Figure 8. Source paths before and after FA1 opens. Blue marks the energized tie.](diagrams/schematic.png)
Table 2. First settled operating point before repair. Power columns are MW.
|Scenario|Time s|Recovered|Offline|Min pu|Loss kW|
|---|---|---|---|---|---|
|Normal|0|—|0|0.9817|42.79|
|FA1 trip|5|2.68|0|0.9604|79.18|
|TA outage|5|2.68|0|0.9604|79.18|
|Both feeders|4|0|5.05|1.0200|0.00|
|Peak|5|2.14|6.48|0.9520|89.97|
|Low PV|0|—|0|0.9794|50.44|
|Limited TB|5|0.54|2.14|0.9697|43.42|
|Delay|15|2.68|0|0.9604|79.18|
The minimum covers energized buses only. The high value for the two-feeder outage belongs to the remaining source area. All 1,106 customers are offline in that case. Zero losses follow from zero demand supplied and omitted no-load losses.
---
# 7.3   Detection and isolation
![Figure 9. FA1 tripped. The north districts lose supply.](screenshots/fault.png)
![Figure 10. Confirmed lockout after a four-second additional delay.](screenshots/isolated.png)
The two frames show the same disconnected region because local interruption precedes supervisory confirmation. The stage text and event history identify the change. The screenshot run includes four extra seconds to separate the steps visually.
---
# 7.4   Verified service restoration
![Figure 11. X1 supplies the north districts while FA1 stays open.](screenshots/restored.png)
Table 3. Recorded default FA1 event sequence with zero added delay.
|Simulated s|Event|Interpretation|
|---|---|---|
|0|Detected|FA1 supplied by the event|
|2|Isolated|389 customers interrupted|
|3|Searching|Check tie combinations|
|4|Switching|16 AC trials, X1 selected|
|5|Restored|2.68 MW recovered|
The reference run recorded approximately 468 ms for candidate evaluation. Differences between computers and solver runs are expected. The screenshot shows second 9 because its additional delay differs from Table 3.
Closing X1 alone restored every interrupted customer. Closing X2 alone left LA outside its voltage band. Opening FA2 while closing X1 reduced calculated losses to 31.06 kW, yet restored fewer consumers. Comparing losses without checking the amount of served demand would favor the wrong solution.
---
# 7.5   Electrical interpretation
![Figure 12. Normal and transferred bus voltages and branch utilization.](diagrams/profile.png)
## Feeder stress after transfer
The source initially injects 4.54279 MW. Subtracting PV from gross demand gives 5.05 − 0.55 = 4.50 MW. The difference agrees with the calculated 42.79 kW loss. Following the transfer, the maximum line utilization rises from 42.17% to 82.54%. The minimum bus voltage falls to 0.9604 pu. Both remain within the study limits.
## When full recovery fails
With TB limited to 3.25 MVA, closing X1 alone violated limits at LA, LB and TB. Opening FA2 before the logical transfer restricted the restored group to the hospital. This recovered 20.15% of interrupted MW and 100% of interrupted critical MW. Only one customer account returned. The result illustrates why both MW and customer counts matter.
In the peak case the hospital itself requires 6.48 MW. A compliant supply to that load was unavailable in the tested plans. The controller recovered 388 other customers. Priority matters only among electrically acceptable solutions.
---
# 7.6   Matched timing comparison
![Figure 13. Loss, recovered demand and timing comparisons from recorded runs.](diagrams/outcomes.png)
Table 4. Same FA1 outage and 600-second repair horizon.
|Quantity|Conventional|Automatic|
|---|---|---|
|Interruption duration|121 s|5 s|
|Energy not supplied|90.078 kWh|3.722 kWh|
|Run SAIDI|0.7093 min|0.0293 min|
|Run SAIFI|0.3517|0.3517|
The conventional baseline assumes an operator requests the verified transfer at second 120. One switching step brings service back at second 121. It reuses the same feasible plan to isolate timing effects. This is a configurable counterfactual, with no measured human response data.
For the automatic case equation (5) gives 2.68 × 5 / 3.6 = 3.722 kWh. Changing the imposed duration changes the result proportionally while the interrupted count remains constant. The difference cannot be generalized to an annual reliability benefit.
---
# 8   Course syllabus mapping
Table 5. Links to Smart Grid Technologies, EEE1009.
|Unit|Demonstrated feature|Conceptual extension|
|---|---|---|
|1   Smart grid foundations|Conventional timing comparison and self-healing|Utility resilience planning|
|2   Technologies I|Outage list, customer counts, served demand and automatic switching|Full energy and outage management systems|
|3   Technologies II|Substation state, feeder alarms and breaker interlocks|IED coordination and industrial SCADA|
|4   DER and microgrids|PV injection, reduction experiment and battery load|Grid-forming storage and island control|
|5   ICT|REST commands, live snapshots and imposed delay|Field communication standards and quality of service|
## Suggested classroom exercise
First compare the normal and reduced-solar cases. With PV falling from 0.55 to 0.11 MW the measured losses change from 42.79 to 50.44 kW. Ask which element is responsible for balancing the extra demand and why the percentage change in loss differs from the percentage change in PV output.
Next compare the limited backup and peak cases. Explain why the same priority hierarchy produces a supplied hospital in one case and an interrupted hospital in the other. The distinction between a service preference and a hard operating limit is central to the exercise.
Finally increase the communication delay and observe which event timestamps move. The browser exchanges JSON over a WebSocket. The project does not implement IEC 61850 or an industrial SCADA communication stack.
---
# 9   Limitations and future scope
## 9.1   Electrical and protection assumptions
The feeder is synthetic and balanced. Line models omit charging capacitance, mutual coupling and phase-specific impedances. Transformer magnetizing current and core losses are zero. Demand is constant within a scenario except for the explicit stress event. The absence of measured load curves, validated equipment data and protection settings limits interpretation.
The trip mechanism receives a known zone. It cannot infer a physical fault location from sparse measurements. A future study could add sequence networks, calibrated source impedances, grounding arrangements and time-current coordination. That work would require a separate validation dataset.
## 9.2   Control and communication limits
The bounded search considers two ties and one extra opening. It cannot guarantee a global optimum in a larger network. Candidate verification covers the resulting steady state. Inrush, cold-load pickup, switching order, communications failure and loss of synchronization require more detailed models. Fixed delay represents an imposed waiting interval. It omits packet loss, jitter and clock drift.
## 9.3   Research directions
A useful next step is a benchmark feeder with published parameters and reference solutions. A second extension would compare an estimated state with the known simulated state under measurement noise. An AI-assisted ranking method could propose candidates for the same deterministic feasibility checks.
An isolated hardware-in-the-loop laboratory could eventually emulate IEDs and IEC 61850 message semantics. Such a project would require independent protection, engineering review and a dedicated test environment. GridHeal contains no facility for sending operating commands to physical switchgear.
---
# 10   Conclusion
The study demonstrates how switching, network connectivity and power flow jointly determine which loads can return after a distribution outage. The model connects a 15-bus electrical network to a city, a single-line drawing and an event history. Each representation refers to the same equipment identifiers and accepted operating point.
The principal finding is that spare connectivity and spare electrical capacity are distinct. After FA1 opened, X1 restored 2.68 MW while keeping all monitored live voltages and branch loadings within the selected limits. The X2-only alternative failed its voltage check. The accepted arrangement carried higher losses than normal supply, which provides a reason to return to the regular arrangement after repair.
The limited transformer experiment demonstrated a different outcome. With the full transfer infeasible, the search retained the hospital at the expense of wider recovery. Removing both feeder heads left no energized route for the ties. These outcomes help explain why a successful controller must sometimes leave equipment open.
The matched timing experiment separated an assumed dispatch delay from computational effort and from outage duration. Five simulated seconds of interrupted demand produced 3.72 kWh of unserved energy. That figure belongs to the defined load and event schedule. It provides a reproducible teaching example for reliability accounting.
The software contribution is a traceable link between a user action, an electrical solution and a displayed consequence. The strongest use of the project is a supervised classroom investigation in which the student predicts a transfer, checks the calculated limits and explains any discrepancy.
---
# References
[1] U.S. Department of Energy, “Fault Location, Isolation, and Service Restoration Technologies Reduce Outage Impact and Duration,” Smart Grid Investment Grant Program, Dec. 2014. Available at https://www.energy.gov/documents/b5draftreport-12-18-2014pdf-1
[2] National Institute of Standards and Technology, NIST Framework and Roadmap for Smart Grid Interoperability Standards, Release 4.0, NIST SP 1108r4, 2021. doi 10.6028/NIST.SP.1108r4.
[3] M. E. Baran and F. F. Wu, “Network reconfiguration in distribution systems for loss reduction and load balancing,” IEEE Transactions on Power Delivery, vol. 4, no. 2, pp. 1401–1407, 1989. doi 10.1109/61.25627.
[4] L. Thurner et al., “pandapower — An open-source Python tool for convenient modeling, analysis, and optimization of electric power systems,” IEEE Transactions on Power Systems, vol. 33, no. 6, pp. 6510–6521, 2018. doi 10.1109/TPWRS.2018.2829021.
[5] pandapower developers, “Balanced AC Power Flow,” technical documentation. Available at https://pandapower.readthedocs.io/en/latest/powerflow/ac.html
[6] NetworkX developers, “NetworkX documentation,” graph algorithms and component functions. Available at https://networkx.org/documentation/stable/
## Evidence note
All numerical values attributed to GridHeal are derived from the supplied configuration, test executions and run files. The sources above provide technical context. None supplies the operator delay, customer counts or synthetic network parameters used here.
---
# Appendix A   Electrical data
Table 6. Bus configuration. Q in MVAr equals 0.32 times the listed MW.
|Bus|District|kV|MW|Priority|Accounts|
|---|---|---|---|---|---|
|G|Grid|33|0|0|0|
|A1|North station|11|0|0|0|
|A2|Hospital|11|0.54|5|1|
|A3|University|11|0.36|3|12|
|A4|Business|11|0.58|2|56|
|A5|PV|11|0|0|0|
|A6|Industrial|11|0.78|1|5|
|B1|South station|11|0|0|0|
|B2|Emergency|11|0.28|4|2|
|B3|Battery|11|0.08|2|1|
|B4|Offices|11|0.49|2|46|
|B5|Residential|11|0.51|2|380|
|B6|Factory|11|0.63|1|8|
|LA|Residential|0.415|0.42|2|315|
|LB|Residential|0.415|0.38|2|280|
FA1–FA5 and FB1–FB5 connect consecutive numbered buses. Each section is 0.55 km with R = 0.19 Ω/km, X = 0.27 Ω/km and rating 310 A. X1 joins A2–B2 and X2 joins A6–B6. Each tie spans 1.10 km with the same per-kilometre parameters.
TA and TB are 6.3 MVA units from G to A1 and B1. DA and DB are 0.63 MVA units from A5 to LA and B3 to LB. Each uses 6% impedance magnitude and 0.8% resistive component. The special capacity case changes only TB to 3.25 MVA before the trip.
---
# Appendix B   API reference
Table 7. HTTP resources relative to /api unless indicated.
|Method|Resource|Purpose|
|---|---|---|
|GET|/health, /grid|Status and snapshot|
|GET|/grid/components|All devices|
|GET|/grid/components/{id}|Individual device|
|GET|/grid/measurements|Solved data|
|GET|/grid/topology|Connections and faults|
|GET|/scenarios|Laboratory catalogue|
|POST|/scenarios/run|Initialize a case|
|POST|/faults/inject|New fault run|
|POST|/faults/clear|Repair and normalize|
|POST|/simulation/start|Start or resume|
|POST|/simulation/pause|Freeze clock|
|POST|/simulation/reset|Return to base|
|POST|/simulation/step|Pause and increment|
|POST|/healing/execute|Evaluate transfer|
|POST|/switches/{id}/operate|Set closed state|
|GET|/analytics, /events|Metrics and log|
|GET|/reports/export|CSV, JSON or text|
|WS|/ws/simulation at root|Snapshot stream|
For a matched case send {"scenario":"single","mode":"Compare","manual":120,"duration":600} to the scenario endpoint. For a manual closure send {"closed":true} to the desired switch. The local /docs route provides the interactive OpenAPI description. The client uses seconds, MW, MVAr, kV, A, kW loss and kWh unserved energy.
---
# Appendix C   Installation and reproduction
## C.1   Source and environment
The accompanying Git workspace contains backend/app, frontend/src, data, scripts and docs. No public repository address is assumed. Use Python 3.11 and Node.js 20.20 or another version accepted by the pinned Vite dependencies. Run the following from the repository root in separate terminals as described in README.md.
```text
python -m venv .venv
.venv\Scripts\python -m pip install -r backend/requirements.txt
.venv\Scripts\python -m uvicorn backend.app.main:app
```
In the second terminal change to frontend, run npm ci and then npm run dev. Open the local address printed by Vite. Wait for the simulation server to finish its first AC solve. Use one backend worker.
## C.2   Evidence workflow
Run python -m pytest backend/tests with the environment active. Run npm test, npm run lint and npm run build from frontend. At the root, python -m scripts.measure writes the measured stages and the matched comparison. Install scripts/requirements.txt for the optional Windows report workflow. With both servers active, python scripts/capture.py records the browser sequence in Chrome.
The figures script reads the run files and creates SVG and PNG illustrations. The report script reads the Markdown source, writes the editable Word document and uses installed Microsoft Word for PDF pagination. The slides script uses the same captured figures. Recheck page references if the report is edited.
---
# Appendix D   Additional evidence
![Figure 14. Single-line display after the verified transfer.](screenshots/topology.png)
![Figure 15. Analytics view for the same operating point.](screenshots/analytics.png)
The files docs/results/runs.json and comparison.json contain machine-readable measurements. The event arrays preserve stage order and the audit records identify rejected and feasible trials. The screenshots are browser captures from the running application.