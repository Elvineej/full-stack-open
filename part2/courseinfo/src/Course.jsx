const Header = (props) => {
  return <h2>{props.course}</h2>;
};

const Part = (props) => {
  return (
    <p>
      {props.part.name} {props.part.exercises}
    </p>
  );
};

const Content = (props) => {
  return (
    <div>
      {props.parts.map((part) => (
        <Part key={part.id} part={part} />
      ))}
    </div>
  );
};

const Total = (props) => {
  const total = props.parts.reduce(
    (sum, part) => sum + part.exercises,
    0
  );

  return (
    <p>
      <strong>total of {total} exercises</strong>
    </p>
  );
};

const Course = (props) => {
  const course = props.course;

  return (
    <section>
      <Header course={course.name} />
      <Content parts={course.parts} />
      <Total parts={course.parts} />
    </section>
  );
};

export default Course;