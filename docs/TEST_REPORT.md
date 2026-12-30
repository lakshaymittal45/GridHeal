# Verification record

Windows, Python 3.11.9, Node 20.20.0, Chrome via Playwright. The Python environment is isolated. Direct requirements reflect the installed versions. Frontend dependencies are locked.

|Check|Result|Evidence|
|---|---|---|
|Pytest|11 passed, one test-client deprecation warning|[output](results/pytest.txt)|
|Vitest|4 passed|[output](results/vitest.txt)|
|ESLint|Exit 0|npm run lint|
|Vite production build|Passed with a JavaScript chunk size advisory|[output](results/build.txt)|
|Chrome city and pages|Rendered, no uncaught page error during capture|[screenshots](screenshots/)|
|Interactive commands|Camera controls exercised, manual X1 restoration, Compare and limited case passed|[output](results/controls.txt)|
|Word/PDF|Word exported 33 pages with 15 figures, headings checked against contents|[report](../GridHeal_Project_Report.pdf)|
|PowerPoint|15 slides opened, no measured text overflow|[slides](../GridHeal_Presentation.pptx)|

Run the [README](../README.md) verification commands for a fresh result. The TestClient warning concerns the future of its httpx adapter. Chrome also reports a Three.js clock deprecation in the rendering dependencies. No frame-rate benchmark was conducted.

## Numerical evidence

[Stage snapshots](results/runs.json) contain actual AC results at the first observation of each stage. [Comparison](results/comparison.json) contains two full runs at the same 600 s horizon. The table reports the first settled state before repair. A blank recovery entry represents no event.

|Case|State|Recovered MW|Unserved MW|Loss kW|
|---|---|---:|---:|---:|
|Normal|Normal|—|0|42.79|
|Single|Restored|2.68|0|79.18|
|Transformer|Restored|2.68|0|79.18|
|Multiple|No transfer|0|5.05|0|
|Peak|Partial|2.14|6.48|89.97|
|Solar|Normal|—|0|50.44|
|Limited|Partial|0.54|2.14|43.42|
|Delay|Restored|2.68|0|79.18|

FA1 disrupted 389 accounts. X1 restored all of them with a minimum voltage of 0.9604 pu. X2 alone failed the LA voltage check. The limited transfer opened FA2, retained hospital service and left 388 accounts interrupted. The automatic reference took 5 simulated seconds and 3.722 kWh ENS. An assumed 120-second operator dispatch plus one switching step yielded 121 seconds and 90.078 kWh ENS. The screenshots deliberately use an extra four seconds of delay.

The failed convergence test substitutes a solver exception and checks containment. Interlocks reject a locked closure and a cycle. Earlier tests exposed precision in a 100% comparison, an empty history case and selection clearing after clicking a projected label. Those were corrected before the passing runs. Simulations use synthetic data and provide no evidence of performance on a physical grid.

Cloud deployment, true field communications, independent island operation and the optional IEEE benchmark are outside the verified scope.
