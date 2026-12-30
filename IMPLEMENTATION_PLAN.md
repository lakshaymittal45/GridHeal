# GridHeal delivery plan
1. Configure 15 buses. G (33 kV) supplies two 11 kV radials through TA and TB. A1–A6 and B1–B6 have sectionalizers, two cross ties X1/X2 and two 0.415 kV terminal transformers. Use synthetic aggregate customer counts and fixed PQ loads.
2. Solve with pandapower. Screen tie combinations and partial transfers with NetworkX and AC limits. Test independently.
3. Serialize commands in one FastAPI process. POST returns the same snapshot as GET /api/grid and /ws/simulation (nodes, edges, metrics, events and clock). IDs key both views.
4. Build instanced city and selectable overhead routes with R3F.
5. Add controls, single line, analysis, laboratory and project pages.
6. Exercise live HTTP and socket updates.
7. Test reset, interlocks and scenarios, capture evidence.
8. Produce academic report, slides and demonstration materials from recorded evidence.
