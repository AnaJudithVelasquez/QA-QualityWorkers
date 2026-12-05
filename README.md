
# QA-QualityWorkers | CampoClaro

## 1. Presentación del proyecto

El proyecto tiene como objetivo diseñar, implementar y ejecutar pruebas de software sobre CampoClaro, con el propósito de evaluar su comportamiento funcional, la lógica de sus componentes y su eficiencia de desempeño.

CampoClaro es una aplicación web orientada a la gestión del rodeo bovino y al seguimiento de indicadores reproductivos y productivos.

### Integrantes

- Ana Judith Velasquez
- Maria del Mar Perez
- David Segundo Giron

### Sistema objeto de pruebas

El código fuente original de CampoClaro se mantiene en un repositorio independiente. QA-QualityWorkers contiene los scripts, configuraciones y recursos desarrollados por el equipo para el proceso de pruebas de software.

**Repositorio original:** [CampoClaro - Vaky](https://github.com/cghidalgos/vaky)

## 2. Alcance de las pruebas

El proceso de pruebas comprende cuatro módulos, ocho historias de usuario y veinte criterios de aceptación.

| Historia de usuario | Funcionalidad | Unitarias | Funcionales | No funcionales |
| --- | --- | ---: | ---: | ---: |
| HU-01 | Consultar vacas | 2 | 8 | 3 |
| HU-02 | Registrar vaca | 2 | 4 | 0 |
| HU-03 | Actualizar vaca | 3 | 2 | 0 |
| HU-04 | Eliminar vaca | 2 | 2 | 0 |
| HU-05 | Consultar riesgo reproductivo | 3 | 6 | 3 |
| HU-06 | Consultar indicadores generales | 2 | 2 | 3 |
| HU-07 | Importar registros mediante CSV | 3 | 4 | 0 |
| HU-08 | Exportar registros mediante CSV | 2 | 1 | 3 |
| **Total** | | **19** | **29** | **12** |

### Técnicas de diseño

- **Pruebas unitarias:** caja blanca, mediante cobertura de decisiones y condiciones.
- **Pruebas funcionales:** caja negra, mediante partición de equivalencia, análisis de valores límite, tablas de decisión y transición de estados.
- **Pruebas no funcionales:** evaluación de la eficiencia de desempeño mediante escenarios de rendimiento y carga.

## 3. Herramientas y tecnologías

El sistema objeto de pruebas utiliza Python, FastAPI, Next.js, TypeScript y SQLite.

| Herramienta | Versión de referencia | Propósito |
| --- | --- | --- |
| Python | 3.12 | Entorno de ejecución de pruebas unitarias |
| Pytest | 9.2.0 | Automatización de pruebas unitarias |
| Pytest-cov | 7.1.0 | Medición de cobertura de código |
| Coverage.py | 7.17.5 | Análisis de cobertura |
| Node.js | 24 | Entorno de ejecución de pruebas funcionales |
| Playwright | 1.65.1 | Automatización de pruebas funcionales |
| TypeScript | 7.0.2 | Desarrollo de scripts funcionales |
| Apache JMeter | 5.6.3 | Pruebas de rendimiento y carga |
| Java | 17 | Entorno de ejecución de JMeter |
| Docker y Docker Compose | 29.7.2 / 5.5.1 | Preparación del entorno aislado de pruebas |
| Git y GitHub | — | Control de versiones y trabajo colaborativo |
| GitHub Actions | — | Integración y despliegue continuo |
| Jira | — | Gestión y seguimiento de actividades |
| Confluence | — | Documentación del proceso de pruebas |

## 4. Estructura del repositorio

```text
QA-QualityWorkers/
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── cd.yml
├── scripts/
│   └── reset-test-db.py
├── tests/
│   ├── unit/
│   │   ├── conftest.py
│   │   └── test_mu*.py
│   ├── functional/
│   │   ├── api/
│   │   ├── fixtures/
│   │   └── ui/
│   └── nonfunctional/
│       ├── plans/
│       │   ├── base.jmx
│       │   ├── pruebas-ana.jmx
│       │   ├── pruebas-maria.jmx
│       │   ├── pruebas-david.jmx
│       │   └── pruebas-consolidado.jmx
│       └── jmeter.properties
├── .gitignore
├── docker-compose.test.yml
├── package-lock.json
├── package.json
├── playwright.config.ts
├── pytest.ini
├── requirements-test.txt
├── tsconfig.json
└── README.md
```

Las pruebas unitarias se organizan por método, las funcionales por historia de usuario y modalidad de ejecución (interfaz gráfica o API), y las no funcionales mediante planes individuales y un plan consolidado de JMeter.

## 5. Configuración y ejecución de pruebas

### 5.1. Preparación del entorno

Se requiere disponer de Git, Python 3.12, Node.js 24, npm, Docker con Docker Compose, Java 17 y Apache JMeter 5.6.3.

Los siguientes comandos corresponden a un entorno Windows con PowerShell.

Desde una carpeta de trabajo, se realiza la clonación de ambos repositorios:

```powershell
git clone https://github.com/AnaJudithVelasquez/QA-QualityWorkers.git
git clone https://github.com/cghidalgos/vaky.git

git -C vaky checkout --detach 7f4f3cc68c7ba67f037f797fd5fd1d28ae2a6669

cd QA-QualityWorkers
```

La organización de las carpetas debe conservar la siguiente estructura:

```text
Carpeta de trabajo/
├── QA-QualityWorkers/
└── vaky/
```

La revisión del código fuente original se fija mediante el identificador del commit utilizado durante el proceso de pruebas, con el propósito de mantener la reproducibilidad de los resultados.

### 5.2. Pruebas unitarias

Se crea y activa un entorno virtual de Python:

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1

python -m pip install --upgrade pip
python -m pip install -r ../vaky/backend/requirements.txt
python -m pip install -r requirements-test.txt
python -m pip check
```

Se configura la ubicación del sistema objeto de pruebas:

```powershell
$env:CAMPOCLARO_ROOT = (Resolve-Path ../vaky).Path
```

Se ejecutan las pruebas unitarias y se generan los reportes de resultados y cobertura:

```powershell
New-Item -ItemType Directory -Force test-results/unit | Out-Null

python -m pytest tests/unit `
  --junitxml=test-results/unit/resultados-general.xml `
  --cov=app.main `
  --cov=app.risk `
  --cov-branch `
  --cov-report=term-missing `
  --cov-report=xml:test-results/unit/coverage-general.xml `
  --cov-report=html:test-results/unit/coverage-general
```

El reporte HTML se encuentra en:

`test-results/unit/coverage-general/index.html`

Las pruebas unitarias utilizan recursos de prueba independientes y no requieren iniciar los contenedores de Docker.

### 5.3. Preparación del entorno aislado

Para ejecutar las pruebas funcionales y no funcionales, se inicia Docker y se construye el entorno de pruebas:

```powershell
docker compose -p campoclaro-qa -f docker-compose.test.yml up -d --build

docker compose -p campoclaro-qa -f docker-compose.test.yml ps
```

Se verifica la disponibilidad del backend y del frontend:

| Componente | Dirección |
| --- | --- |
| Frontend | http://localhost:3001 |
| Backend | http://127.0.0.1:8002 |
| Verificación del backend | http://127.0.0.1:8002/api/health |

```powershell
Invoke-RestMethod http://127.0.0.1:8002/api/health

Invoke-WebRequest http://localhost:3001 -UseBasicParsing
```

Una vez disponibles ambos componentes, se restablece la base de datos del entorno de pruebas:

```powershell
docker exec -w /app campoclaro-qa-backend python /app/reset-test-db.py
```

El script establece seis registros bovinos de referencia. El entorno utiliza una base de datos SQLite independiente, almacenada en un volumen de Docker, sin intervenir la base de datos original de CampoClaro.

### 5.4. Pruebas funcionales

Se instalan las dependencias y el navegador Chromium:

```powershell
npm ci
npx playwright install chromium
npx tsc --noEmit
```

Se verifica el listado de casos de prueba:

```powershell
npx playwright test --list
```

Se ejecutan las pruebas funcionales:

```powershell
npm run test:functional
```

Para visualizar la ejecución en el navegador:

```powershell
npm run test:functional:headed
```

Para consultar el reporte HTML:

```powershell
npm run report:functional
```

La configuración utiliza un trabajador, sin ejecución paralela ni reintentos automáticos. La base de datos de pruebas se restablece antes y después de cada caso mediante los recursos definidos en `tests/functional/fixtures/`.

Los reportes se generan en:

- `playwright-report/`
- `test-results/functional/resultados.xml`

### 5.5. Pruebas no funcionales

Se utiliza Apache JMeter en modo no gráfico, con el plan consolidado ubicado en:

`tests/nonfunctional/plans/pruebas-consolidado.jmx`

El plan evalúa cuatro operaciones del backend mediante tres escenarios de ejecución:

| Escenario | Usuarios virtuales | Ramp-up | Iteraciones por usuario | Peticiones |
| --- | ---: | ---: | ---: | ---: |
| ENF-01 | 1 | 1 s | 10 | 40 |
| ENF-02 | 10 | 5 s | 10 | 400 |
| ENF-03 | 25 | 10 s | 10 | 1000 |

Cada iteración comprende cuatro peticiones HTTP GET, con una pausa de 1000 ms antes de cada petición.

Se verifica que JMeter se encuentre disponible:

```powershell
jmeter -v
```

Se crea el directorio de resultados:

```powershell
New-Item -ItemType Directory -Force test-results/nonfunctional | Out-Null
```

Se restablece la base de datos antes de cada escenario.

**Escenario ENF-01:**

```powershell
docker exec -w /app campoclaro-qa-backend python /app/reset-test-db.py

jmeter -n `
  -t tests/nonfunctional/plans/pruebas-consolidado.jmx `
  -q tests/nonfunctional/jmeter.properties `
  -Jusuarios=1 -Jrampup=1 -Jiteraciones=10 `
  -l test-results/nonfunctional/ENF-01-resultados.jtl `
  -j test-results/nonfunctional/ENF-01-ejecucion.log `
  -e -o test-results/nonfunctional/ENF-01-reporte-html
```

**Escenario ENF-02:**

```powershell
docker exec -w /app campoclaro-qa-backend python /app/reset-test-db.py

jmeter -n `
  -t tests/nonfunctional/plans/pruebas-consolidado.jmx `
  -q tests/nonfunctional/jmeter.properties `
  -Jusuarios=10 -Jrampup=5 -Jiteraciones=10 `
  -l test-results/nonfunctional/ENF-02-resultados.jtl `
  -j test-results/nonfunctional/ENF-02-ejecucion.log `
  -e -o test-results/nonfunctional/ENF-02-reporte-html
```

**Escenario ENF-03:**

```powershell
docker exec -w /app campoclaro-qa-backend python /app/reset-test-db.py

jmeter -n `
  -t tests/nonfunctional/plans/pruebas-consolidado.jmx `
  -q tests/nonfunctional/jmeter.properties `
  -Jusuarios=25 -Jrampup=10 -Jiteraciones=10 `
  -l test-results/nonfunctional/ENF-03-resultados.jtl `
  -j test-results/nonfunctional/ENF-03-ejecucion.log `
  -e -o test-results/nonfunctional/ENF-03-reporte-html
```

Los reportes HTML se consultan mediante el archivo `index.html` de cada directorio de resultados.

Para repetir una ejecución, se utilizan nombres de salida diferentes y directorios de reportes nuevos o vacíos, con el fin de conservar las evidencias anteriores.

### 5.6. Finalización del entorno de pruebas

Una vez finalizadas las ejecuciones, se detienen los contenedores:

```powershell
docker compose -p campoclaro-qa -f docker-compose.test.yml stop
```

Esta operación conserva el volumen de datos del entorno de pruebas.

## 6. Resultados e integración continua

### 6.1. Resultados consolidados

| Tipo de prueba | Ejecutadas | Aprobadas | Fallidas | Aprobación |
| --- | ---: | ---: | ---: | ---: |
| Unitarias | 19 | 19 | 0 | 100 % |
| Funcionales | 29 | 29 | 0 | 100 % |
| No funcionales | 12 | 12 | 0 | 100 % |
| **Total** | **60** | **60** | **0** | **100 %** |

Los resultados corresponden a las ejecuciones finales consolidadas de los casos de prueba definidos.

### 6.2. Cobertura de código

| Archivo | Sentencias | Ramas | Cobertura combinada |
| --- | ---: | ---: | ---: |
| main.py | 73 % | 63 % | 71 % |
| risk.py | 97 % | 95 % | 96 % |
| **Total** | **78 %** | **76 %** | **77 %** |

La cobertura corresponde a los archivos analizados mediante Pytest-cov y Coverage.py, y no representa la totalidad del código fuente de CampoClaro.

### 6.3. Resultados de rendimiento y carga

| Escenario | Usuarios | Peticiones | Tiempo promedio | Errores | Peticiones/s |
| --- | ---: | ---: | ---: | ---: | ---: |
| ENF-01 | 1 | 40 | 8,15 ms | 0 % | 1,01 |
| ENF-02 | 10 | 400 | 12,00 ms | 0 % | 9,07 |
| ENF-03 | 25 | 1000 | 12,07 ms | 0 % | 20,30 |

Se registran 1440 peticiones exitosas y un porcentaje de error del 0 %. Los tiempos promedio cumplen los criterios de aceptación establecidos para las cuatro operaciones evaluadas.

Estos resultados corresponden a un entorno local y controlado de pruebas con seis registros de referencia.

### 6.4. Integración y despliegue continuo (CI/CD)

El repositorio utiliza GitHub Actions para automatizar la integración continua y configurar el despliegue automático en un entorno aislado de pruebas.

| Archivo | Función |
| --- | --- |
| `.github/workflows/ci.yml` | Automatización de pruebas unitarias y funcionales, medición de cobertura y generación de reportes. |
| `.github/workflows/cd.yml` | Despliegue temporal mediante Docker, verificación de disponibilidad del sistema y comprobación de la base de datos de pruebas. |

El flujo de integración continua comprende la ejecución de las pruebas unitarias, la preparación del entorno Docker, la ejecución de las pruebas funcionales y el almacenamiento de los reportes como artefactos.

La configuración de despliegue continuo establece como condición una ejecución exitosa de CI originada por un push en las ramas `develop` o `main`.

La ejecución consolidada de integración continua registra:

- 19 pruebas unitarias aprobadas.
- 29 pruebas funcionales aprobadas.
- Cobertura combinada de código del 77 %.
- Duración total de 3 minutos y 20 segundos en la ejecución CI #6.
- Dos artefactos de resultados generados.

Los artefactos de GitHub Actions cuentan con un periodo de conservación de 30 días.

Las pruebas no funcionales se ejecutan de manera independiente mediante JMeter, de acuerdo con la estrategia de pruebas establecida.

## 7. Trabajo colaborativo y documentación

El control de versiones se organiza mediante las siguientes ramas:

- `main`: versión principal y estable del proyecto de pruebas.
- `develop`: integración y validación de los avances del equipo.
- Ramas de trabajo: implementación de actividades y contribuciones específicas.

La integración de cambios se realiza mediante Pull Requests, conservando las ramas de trabajo y la trazabilidad de las contribuciones.

### Enlaces del proyecto

- [Repositorio QA-QualityWorkers](https://github.com/AnaJudithVelasquez/QA-QualityWorkers)
- [Repositorio original de CampoClaro](https://github.com/cghidalgos/vaky)
- [GitHub Actions - Ejecuciones automatizadas](https://github.com/AnaJudithVelasquez/QA-QualityWorkers/actions)
- [Jira - Tablero del proyecto](https://ajvelasquezestudiante.atlassian.net/jira/software/projects/SCRUM/boards/1/backlog)
- [Confluence - Documentación](https://ajvelasquezestudiante.atlassian.net/wiki/spaces/~71202016d6e5ce3e9d4575b6fcec98cd539773/folder/23298050)

---