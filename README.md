# GridHeal

An interactive 3D distribution automation laboratory for Smart Grid Technologies (EEE1009), Punjab Engineering College, Chandigarh. The classroom model has 15 buses, 16 switchable branches, two normally open ties and 1,106 synthetic customer accounts.

![GridHeal simulator](docs/screenshots/normal.png)

## Run locally

For the Windows startup command and first-time setup, see [run.txt](run.txt).

Use Python 3.11 and Node.js 20.20 with npm. Network access is needed to install dependencies. All city geometry, fonts and calculations run locally. No keys or account are required.

From the repository root in PowerShell, install once.

```powershell
py -3.11 -m venv .venv
.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
npm ci --prefix frontend
```

If using the prepared workspace, dependencies are already installed. Start one backend and one frontend. The first numerical import can take a while.

```powershell
.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

In a second terminal at the root run the following.

```powershell
npm run dev --prefix frontend -- --host 127.0.0.1 --strictPort
```

Open [GridHeal](http://127.0.0.1:5173). Stop the terminal processes with Ctrl+C. Alternatively, on Windows run **start.ps1** once for hidden local services with output in the root log files. On macOS or Linux use python3.11 -m venv .venv and substitute .venv/bin/python for the Windows interpreter.

Select **Launch simulator → Inject fault**. After five simulated seconds FA1 remains locked and X1 supplies the hospital. Use Analytics to inspect the rejected X2-only option.

![Verified transfer](docs/screenshots/restored.png)

## Architecture

![Data flow](docs/diagrams/architecture.svg)

- **Browser** uses Vite, React, Tailwind CSS, Three.js, React Three Fiber, Drei, Zustand, Recharts, Framer Motion, Lucide and Axios.
- **Service** uses FastAPI, Uvicorn, Pydantic, HTTP and WebSockets. All clients share a single in-memory experiment.
- **Engineering** uses NetworkX forest and connectivity checks, pandapower AC trials, NumPy scaling and Pandas exports. The ranked search prioritizes critical service before customer count, weighted MW, switching count and losses.
- **Model** lives in data/network_config.json. Bus values are name, MW, priority, customer count, x and z. Line values are km, ohms/km resistance, ohms/km reactance and kA. Visual coordinates are independent of electrical lengths. Restart after editing data.
- **Documentation** includes [Swagger](http://127.0.0.1:8000/docs), [API details](docs/API_DOCUMENTATION.md), [user guide](docs/USER_MANUAL.md), [test record](docs/TEST_REPORT.md) and [report source](docs/PROJECT_REPORT.md).

## Verification and reproduction

```powershell
.venv\Scripts\python.exe -m pytest backend/tests -q
npm test --prefix frontend
npm run lint --prefix frontend
npm run build --prefix frontend
.venv\Scripts\python.exe -m scripts.measure
```

The final command overwrites recorded JSON with a fresh run. For optional documentation generation on Windows, install scripts/requirements.txt into the environment. With both servers running, run scripts/capture.py and scripts/browser_test.py using that interpreter. Both control and reset the local experiment. Chrome is required. Run scripts/figures.py, scripts/report.py and scripts/slides.py in that order from the repository root to regenerate figures, Word/PDF and presentation. PDF export uses desktop Microsoft Word. Rebuild the frontend after regenerating the report.

## Configuration and deployment

Default development requests go through Vite to 127.0.0.1:8000. To change the backend URL, copy frontend/.env.example to frontend/.env and set VITE_API_URL to the backend origin without a trailing slash. Configure ORIGINS in the server environment using comma-separated frontend origins without spaces. backend/.env.example illustrates the value. Pass --env-file backend/.env to Uvicorn if using that file.

Use a private GitHub repository for course work if needed. Exclude .venv, .env, node_modules, dist and logs. No remote or deployment is required locally.

- Vercel frontend settings use frontend as root, npm ci, npm run build and dist as output. Set VITE_API_URL to the HTTPS origin of the server. The client derives WSS automatically.
- Render can use render.yaml from the repository root. Keep data/ alongside backend/. Set ORIGINS to the deployed frontend origin. Use one worker and allow memory and startup time for SciPy and pandapower. Use a host that supports persistent WebSocket connections. The application has no authentication and shares all commands. Restrict deployments to a controlled classroom environment.

## Submission files

[Editable report](GridHeal_Project_Report.docx) · [PDF](GridHeal_Project_Report.pdf) · [Slides](GridHeal_Presentation.pptx) · [50 viva questions](docs/VIVA_QUESTIONS.md) · [Six-minute demonstration](docs/DEMO_SCRIPT.md)

## Limits

The solver uses balanced steady states, supplied fault locations and simplified trip events. Fault currents, transient switching, relay coordination and islanded battery dispatch are outside the model. The search permits one extra cut. Account counts and delays are assumptions. SAIFI and SAIDI cover this run only. No physical equipment or industrial protocols are connected. No remote deployment or independent hardware performance benchmark is included.
