import { useEffect } from 'react'
import { HashRouter, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { Icon, type IconName } from './components/icons'
import { ExpToast } from './components/game'
import { RestBar } from './components/ui'
import { syncSeedExercises } from './db'
import ActiveWorkout from './pages/ActiveWorkout'
import Ai, { ImportPlan } from './pages/Ai'
import Cardio from './pages/Cardio'
import Character from './pages/Character'
import Coach, { ImportRoutines } from './pages/Coach'
import { ExerciseDetail, ExerciseList } from './pages/Exercises'
import { HistoryList, WorkoutDetail } from './pages/History'
import Food, { FoodAdd, Recipes } from './pages/Food'
import Home from './pages/Home'
import Progress from './pages/Progress'
import RecipeEditor from './pages/RecipeEditor'
import RoutineEditor from './pages/RoutineEditor'
import Today from './pages/Today'
import Tools from './pages/Tools'

const TABS: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Hoy', icon: 'today' },
  { to: '/fuerza', label: 'Fuerza', icon: 'train' },
  { to: '/cardio', label: 'Cardio', icon: 'run' },
  { to: '/comida', label: 'Comida', icon: 'food' },
  { to: '/progreso', label: 'Progreso', icon: 'progress' },
]

const NO_TABS = ['/entreno', '/importar', '/plan/', '/comida/anadir', '/comida/receta/']

function Shell() {
  const { pathname } = useLocation()
  const tabs = !NO_TABS.some((p) => pathname.startsWith(p))
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <div className={tabs ? 'with-tabs' : undefined}>
      <Routes>
        <Route path="/" element={<Today />} />
        <Route path="/fuerza" element={<Home />} />
        <Route path="/cardio" element={<Cardio />} />
        <Route path="/comida" element={<Food />} />
        <Route path="/comida/dia/:day" element={<Food />} />
        <Route path="/comida/anadir/:day/:meal" element={<FoodAdd />} />
        <Route path="/comida/recetas" element={<Recipes />} />
        <Route path="/comida/receta/:id" element={<RecipeEditor />} />
        <Route path="/ia" element={<Ai />} />
        <Route path="/plan/:code" element={<ImportPlan />} />
        <Route path="/entreno" element={<ActiveWorkout />} />
        <Route path="/rutinas/:id" element={<RoutineEditor />} />
        <Route path="/historial" element={<HistoryList />} />
        <Route path="/historial/:id" element={<WorkoutDetail />} />
        <Route path="/ejercicios" element={<ExerciseList />} />
        <Route path="/ejercicios/:id" element={<ExerciseDetail />} />
        <Route path="/progreso" element={<Progress />} />
        <Route path="/herramientas" element={<Tools />} />
        <Route path="/entrenador" element={<Coach />} />
        <Route path="/personaje" element={<Character />} />
        <Route path="/importar/:code" element={<ImportRoutines />} />
      </Routes>
      {tabs && (
        <div className="tabbar">
          <nav aria-label="Secciones">
            {TABS.map((t) => (
              <NavLink key={t.to} to={t.to} end={t.to === '/'}>
                <Icon name={t.icon} />
                {t.label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
      <RestBar />
      <ExpToast />
    </div>
  )
}

export default function App() {
  useEffect(() => {
    syncSeedExercises()
    navigator.storage?.persist?.() // pide al navegador que no borre los datos
  }, [])
  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  )
}
