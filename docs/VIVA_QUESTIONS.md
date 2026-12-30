# GridHeal viva preparation

## Electrical network

1. **What makes a grid smart?** Sensors, communication and controllable equipment provide information and action beyond passive energy delivery.
2. **What is self-healing?** It is the ability to detect an abnormal event, separate damaged equipment and restore feasible healthy loads.
3. **What does FLISR stand for?** Fault location, isolation and service restoration.
4. **How many buses are modelled?** One utility reference, twelve MV buses and two LV buses give fifteen.
5. **Why a radial feeder?** Each supplied bus has one path to the source, which simplifies tracing flow and protection zones.
6. **What does a bus represent?** A common electrical connection point with a defined nominal voltage.
7. **What is a tie switch?** A device connecting two feeder sections. X1 and X2 are normally open.
8. **Why prevent loops?** The exercise assumes radial protection and operation. A loop would change current paths and protection requirements.
9. **What is the role of a circuit breaker?** To interrupt current including fault current within its rating. The simulator models the resulting open branch.
10. **How is a sectionalizer used?** It divides the feeder so that a selected downstream group can remain isolated or be supplied independently.
11. **What does a transformer do here?** TA and TB step down 33 kV to 11 kV. DA and DB supply 415 V loads.
12. **Why use per unit?** Normalization permits comparison across different voltage levels. At 11 kV, 0.95 pu equals 10.45 kV.
13. **What is active power?** The average rate of real energy conversion, measured here in MW.
14. **What is reactive power?** The quadrature component of complex power associated with energy exchange in reactive elements, expressed in MVAr.
15. **What power factor is implied?** With Q/P = 0.32 the lagging power factor is approximately 0.952.
16. **What is the slack bus?** G sets the reference voltage and supplies the mismatch including losses.
17. **How is the base solution checked by hand?** Demand minus PV plus losses gives 5.05 − 0.55 + 0.04279 = 4.54279 MW from the utility.
18. **Why perform AC power flow?** Connectivity alone cannot determine voltages, reactive flows, thermal utilization or real losses.
19. **Which numerical method is used?** The pandapower runpp call uses its Newton–Raphson default with flat initialization.
20. **What happens if the solver fails?** The candidate is rejected and the last accepted configuration remains available.

## Protection and restoration

21. **How do phase faults differ?** A ground fault involves a path to earth, a line-to-line fault joins phases and a balanced three-phase fault affects all phases symmetrically.
22. **Does GridHeal calculate fault currents?** No. Phase events specify a protective trip. Sequence and grounding data are absent.
23. **How is the fault located?** The event supplies a branch ID. Graph analysis determines the disconnected region.
24. **How does overload detection work?** A selected load is increased to twelve times its PQ demand. A solved violation at the selected feeder is required.
25. **How does automatic isolation work?** A trip removes the branch from service. Lockout confirmation follows the simulated delay. Overloads trip on confirmation.
26. **Can an energized endpoint reclose a fault?** No. Branch membership is checked against the fault set independently of endpoint voltages.
27. **How are alternatives generated?** Try each nonempty tie subset with no cut or one extra opening in the disconnected region.
28. **Why use NetworkX?** A forest check rejects loops and the component containing G identifies energized buses.
29. **What are the operating limits?** Each live voltage must be within 0.95–1.05 pu and line and transformer utilization cannot exceed 100%.
30. **Which loads take priority?** Hospital, emergency services and education are compared in that order before total customer count and weighted MW.
31. **What determines a tie between feasible plans?** After service criteria, fewer changes and then lower losses are preferred.
32. **Why did X2 alone fail after FA1 tripped?** The remote LV bus LA violated the voltage criterion.
33. **What changed in the limited case?** TB was rated at 3.25 MVA. The controller opened FA2 and closed X1 to supply the hospital.
34. **Why can both feeder trips prevent restoration?** No reachable source remains on either side of the ties.
35. **Why does PV fail to support an island?** The plant is modelled as grid-following generation without a voltage reference.
36. **Is the battery dispatched?** No. Its bus has an 80 kW fixed load representing charging and auxiliaries.
37. **What is ENS?** Energy not supplied is disconnected power integrated over time. A 2.68 MW outage for five seconds gives 3.722 kWh.
38. **What does SAIFI measure?** Customer interruptions divided by customers served over the observation period.
39. **What does SAIDI measure?** Total customer interruption minutes divided by the customer population.
40. **Why do the two timing cases have equal SAIFI?** The same accounts lose service once. Only interruption duration changes.

## Software and evidence

41. **What is SCADA?** Supervisory control and data acquisition integrates monitoring and high-level commands.
42. **What is an IED?** An intelligent electronic device performs local measurement, protection or control. GridHeal abstracts those functions.
43. **What is the role of FastAPI?** It exposes typed HTTP operations, a WebSocket and automatically generated API documentation.
44. **Why use React and Zustand?** React updates the views while Zustand shares versioned server snapshots between them.
45. **Why use Three.js?** It renders interactive 3D geometry with lighting, camera controls and picking.
46. **What does instancing improve?** It draws many copies of common geometry using per-instance transforms and colors, reducing draw calls.
47. **How do WebSockets help?** A persistent channel carries state changes without repeated client requests. It does not implement an industrial protocol.
48. **How is computation time different from simulated time?** A performance counter measures actual search time. The controller advances through defined one-second intervals.
49. **Is the manual delay an observed benchmark?** No. The default 120-second dispatch assumption is editable. A switching step completes the transfer.
50. **Which limitations would you address first?** Add measured parameters, an unbalanced model and a verified protection study before interpreting more detailed electrical events.
