
import React, { useState, useEffect } from 'react';
import './App.css';

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  
  // Obtener fecha actual
  const getCurrentDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Estados
  const [tasks, setTasks] = useState([]);
  const [brainDump, setBrainDump] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [newIdea, setNewIdea] = useState('');
  const [selectedDate, setSelectedDate] = useState(getCurrentDate());
  const [loginData, setLoginData] = useState({ email: '', password: '' });

  // Actualizar fecha cada día
  useEffect(() => {
    const interval = setInterval(() => {
      setSelectedDate(getCurrentDate());
    }, 60000); // Revisar cada minuto
    
    return () => clearInterval(interval);
  }, []);

  // Login component
  if (!isLoggedIn) {
    return (
      <div className="login-container">
        <div className="login-card">
          <h1 className="login-title">Bienvenido</h1>
          <p className="login-subtitle">Organiza tu día de manera efectiva</p>
          
          <form onSubmit={(e) => {
            e.preventDefault();
            // Extraer nombre del email (parte antes del @)
            const name = loginData.email.split('@')[0] || 'Usuario';
            setUserName(name);
            setIsLoggedIn(true);
          }}>
            <div className="input-group">
              <label>Correo electrónico</label>
              <input
                type="email"
                placeholder="tu@email.com"
                value={loginData.email}
                onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                required
              />
            </div>
            
            <div className="input-group">
              <label>Contraseña</label>
              <input
                type="password"
                placeholder="*********"
                value={loginData.password}
                onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                required
              />
            </div>
            
            <button type="submit" className="login-button">
              Iniciar sesión
            </button>
          </form>
          
          <p className="login-footer">
            Demo: usa cualquier email y contraseña
          </p>
        </div>
      </div>
    );
  }

  // Calcular tareas con atraso
  const calculateDelayedTasks = () => {
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    return tasks.filter(task => {
      if (!task.completed && task.date === selectedDate) {
        // Comparar horas
        if (task.time) {
          return task.time < currentTime;
        }
      }
      return false;
    }).length;
  };

  const delayedTasks = calculateDelayedTasks();

  // Generar slots de tiempo (de 5 AM a 11 PM)
  const timeSlots = [];
  for (let hour = 5; hour <= 23; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      timeSlots.push(timeString);
    }
  }

  // Filtrar slots para mostrar
  const visibleTimeSlots = timeSlots.filter(time => {
    const hour = parseInt(time.split(':')[0]);
    return hour <= 23; // Mostrar hasta las 22:00
  });

  const handleAddTask = (time, e) => {
    e.preventDefault();
    if (newTask.trim()) {
      setTasks([...tasks, {
        id: Date.now(),
        text: newTask,
        completed: false,
        time: time,
        date: selectedDate,
        priority: false
      }]);
      setNewTask('');
    }
  };

  const handleToggleTask = (taskId) => {
    setTasks(tasks.map(t => 
      t.id === taskId ? {...t, completed: !t.completed} : t
    ));
  };

  const handleAddIdea = (e) => {
    e.preventDefault();
    if (newIdea.trim()) {
      setBrainDump([...brainDump, {
        id: Date.now(),
        text: newIdea,
        date: new Date().toLocaleDateString('es-ES', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        })
      }]);
      setNewIdea('');
    }
  };

  const handleDeleteIdea = (ideaId) => {
    setBrainDump(brainDump.filter(idea => idea.id !== ideaId));
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  // Obtener el nombre del día
  const getDayName = () => {
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    return days[new Date().getDay()];
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Bienvenido {userName}</h1>
        <div className="header-controls">
          <span className="current-date">
            {getDayName()}, {formatDate(selectedDate)}
          </span>
          <button onClick={() => setIsLoggedIn(false)} className="logout-button">
            Cerrar sesión
          </button>
        </div>
      </header>

      <main className="main-content">
        {/* Panel Izquierdo */}
        <div className="left-panel">
          {/* Tareas con atraso */}
          <div className="delayed-card">
            <h3>Tareas con atraso</h3>
            <div className="delayed-info">
              <span className="delayed-number">{delayedTasks}</span>
              <span className="delayed-label">tareas pendientes</span>
            </div>
            {delayedTasks > 0 && (
              <div className="delayed-hint">
                ⏰ Tareas que debiste completar antes
              </div>
            )}
          </div>

          {/* Tareas Prioritarias */}
          <div className="priorities-card">
            <h2>Tareas Prioritarias</h2>
            <div className="timeline">
              {visibleTimeSlots.map((time) => {
                const tasksAtTime = tasks.filter(t => t.time === time && t.date === selectedDate);
                const currentTime = new Date();
                const currentHour = currentTime.getHours();
                const currentMinute = currentTime.getMinutes();
                const [taskHour, taskMinute] = time.split(':').map(Number);
                
                // Determinar si este slot es en el pasado
                const isPast = (taskHour < currentHour) || (taskHour === currentHour && taskMinute < currentMinute);
                
                return (
                  <div key={time} className={`time-row ${isPast ? 'past-slot' : ''}`}>
                    <span className="time">{time}</span>
                    <div className="task-cell">
                      {tasksAtTime.map(task => (
                        <div key={task.id} className={`task ${task.priority ? 'priority' : ''} ${task.completed ? 'completed' : ''}`}>
                          <input
                            type="checkbox"
                            checked={task.completed}
                            onChange={() => handleToggleTask(task.id)}
                          />
                          <span>{task.text}</span>
                        </div>
                      ))}
                      <form onSubmit={(e) => handleAddTask(time, e)} className="add-task">
                        <input
                          type="text"
                          placeholder="+ Agregar tarea"
                          value={newTask}
                          onChange={(e) => setNewTask(e.target.value)}
                        />
                      </form>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Panel Derecho */}
        <div className="right-panel">
          {/* Brain Dump*/}
          <div className="brain-card">
            <h2>Lluvia de ideas</h2>
            <form onSubmit={handleAddIdea} className="add-idea">
              <input
                type="text"
                placeholder="Escribe una idea..."
                value={newIdea}
                onChange={(e) => setNewIdea(e.target.value)}
              />
              <button type="submit">+</button>
            </form>
            <div className="ideas-container">
              {brainDump.length === 0 ? (
              <div className="empty-ideas">
                <p>No hay ideas aún. ¡Escribe alguna!</p>
              </div>
              ) : (
                brainDump.map(idea => (
                <div key={idea.id} className="idea-item">
                  <div className="idea-content">
                    <span className="idea-text">{idea.text}</span>
                    <small className="idea-date">{idea.date}</small>
                  </div>
                  <button 
                    className="delete-idea"
                    onClick={() => handleDeleteIdea(idea.id)}
                    title="Eliminar idea"
                  >
                    ×
                  </button>
                </div>
                ))
              )}
            </div>
          </div>

          {/* Agenda Diaria*/}
          <div className="agenda-card">
            <h2>Agenda Diaria</h2>
            <p className="agenda-subtitle">Haz clic en cualquier tarea para marcarla como completada</p>
            <div className="agenda-container">
              {visibleTimeSlots.map(time => {
                const tasksAtTime = tasks.filter(t => t.time === time && t.date === selectedDate);
                
                return (
                  <div key={time} className="agenda-item">
                    <span className="agenda-time">{time}</span>
                    <div className="agenda-tasks">
                      {tasksAtTime.length > 0 ? (
                        tasksAtTime.map(task => (
                          <div 
                            key={task.id} 
                            className={`agenda-task ${task.completed ? 'completed' : ''}`}
                            onClick={() => handleToggleTask(task.id)}
                          >
                            <span className="task-bullet">•</span>
                            {task.text}
                            {task.completed && <span className="check-mark">✓</span>}
                          </div>
                        ))
                      ) : (
                        <span className="agenda-empty">—</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;

/*EL DISEÑO DE ESTE GESTION DE TAREAS FUE GENERADO POR LA INTELIGENCIA ARTIFICIAL DEEPSEEK*/

/*Lo dejé con todo y emojis por que se ve más bonito :3 */