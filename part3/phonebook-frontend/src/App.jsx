import { useState, useEffect } from "react";
import personService from "./services/persons";
import "./index.css";

const Notification = ({ notification }) => {
  if (!notification) return null;

  return (
    <div
      className={`notification ${notification.type}`}
      role={notification.type === "error" ? "alert" : "status"}
    >
      {notification.message}
    </div>
  );
};

const Filter = ({ filter, onChange }) => (
  <div>
    <label>
      filter shown with{" "}
      <input value={filter} onChange={onChange} />
    </label>
  </div>
);

const PersonForm = ({
  onSubmit,
  newName,
  newNumber,
  onNameChange,
  onNumberChange,
  disabled,
}) => (
  <form onSubmit={onSubmit}>
    <div>
      <label>
        name:{" "}
        <input value={newName} onChange={onNameChange} />
      </label>
    </div>
    <div>
      <label>
        number:{" "}
        <input value={newNumber} onChange={onNumberChange} />
      </label>
    </div>
    <div>
      <button type="submit" disabled={disabled}>add</button>
    </div>
  </form>
);

const Person = ({ person, onDelete, disabled }) => (
  <div>
    {person.name} {person.number}{" "}
    <button
      type="button"
      disabled={disabled}
      onClick={() => onDelete(person)}
    >
      delete
    </button>
  </div>
);

const Persons = ({ persons, onDelete, disabled }) => (
  <div>
    {persons.map((person) => (
      <Person
        key={person.id}
        person={person}
        onDelete={onDelete}
        disabled={disabled}
      />
    ))}
  </div>
);

const App = () => {
  const [persons, setPersons] = useState([]);
  const [newName, setNewName] = useState("");
  const [newNumber, setNewNumber] = useState("");
  const [filter, setFilter] = useState("");
  const [notification, setNotification] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);

  const notify = (message, type = "success") => {
    setNotification({ message, type });
  };

  useEffect(() => {
    let active = true;

    personService.getAll()
      .then((initialPersons) => {
        if (active) {
          setPersons(initialPersons);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (active) {
          setNotification({
            message: "Could not load contacts. Reload to retry.",
            type: "error",
          });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!notification) return;

    const timeout = window.setTimeout(() => {
      setNotification(null);
    }, 5000);

    return () => window.clearTimeout(timeout);
  }, [notification]);

  const handleNameChange = (event) => {
    setNewName(event.target.value);
  };

  const handleNumberChange = (event) => {
    setNewNumber(event.target.value);
  };

  const handleFilterChange = (event) => {
    setFilter(event.target.value);
  };

  const clearForm = () => {
    setNewName("");
    setNewNumber("");
  };

  const handleRequestError = (error, person, operation) => {
    if (error.response?.status === 404 && person) {
      setPersons((current) =>
        current.filter((entry) => entry.id !== person.id)
      );

      notify(
        `Information of ${person.name} has already been removed from server`,
        "error"
      );
    } else {
      const serverMessage = error.response?.data?.error;

      notify(
        typeof serverMessage === "string"
          ? serverMessage
          : `Could not ${operation}. Please try again.`,
        "error"
      );
    }
  };

  const addPerson = async (event) => {
    event.preventDefault();

    if (!loaded || busy) return;

    const name = newName.trim();
    const number = newNumber.trim();

    if (!name || !number) {
      notify("Please enter both a name and a number.", "error");
      return;
    }

    const existing = persons.find(
      (person) => person.name.toLowerCase() === name.toLowerCase()
    );

    if (existing && !window.confirm(
      `${existing.name} is already added to phonebook, replace the old number with a new one?`
    )) {
      return;
    }

    setBusy(true);

    try {
      if (existing) {
        const updated = await personService.update(existing.id, {
          ...existing,
          number,
        });

        setPersons((current) =>
          current.map((person) =>
            person.id === updated.id ? updated : person
          )
        );

        notify(`Updated ${updated.name}`);
      } else {
        const created = await personService.create({ name, number });

        setPersons((current) => current.concat(created));
        notify(`Added ${created.name}`);
      }

      clearForm();
    } catch (error) {
      handleRequestError(
        error,
        existing,
        existing ? "update contact" : "add contact"
      );
    } finally {
      setBusy(false);
    }
  };

  const deletePerson = async (person) => {
    if (busy || !window.confirm(`Delete ${person.name}?`)) {
      return;
    }

    setBusy(true);

    try {
      await personService.remove(person.id);

      setPersons((current) =>
        current.filter((entry) => entry.id !== person.id)
      );

      notify(`Deleted ${person.name}`);
    } catch (error) {
      handleRequestError(error, person, "delete contact");
    } finally {
      setBusy(false);
    }
  };

  const personsToShow = persons.filter((person) =>
    person.name.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div>
      <h2>Phonebook</h2>

      <Notification notification={notification} />

      <Filter filter={filter} onChange={handleFilterChange} />

      <h3>Add a new</h3>

      <PersonForm
        onSubmit={addPerson}
        newName={newName}
        newNumber={newNumber}
        onNameChange={handleNameChange}
        onNumberChange={handleNumberChange}
        disabled={!loaded || busy}
      />

      <h3>Numbers</h3>

      <Persons
        persons={personsToShow}
        onDelete={deletePerson}
        disabled={busy}
      />
    </div>
  );
};

export default App;