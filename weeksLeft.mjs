const AVERAGE_LIFESPAN = 79

function totalWeeks(birthdate = new Date(), lifespan = AVERAGE_LIFESPAN) {
  const death = new Date(birthdate);
  death.setFullYear(death.getFullYear() + lifespan)

  return Math.floor((death - birthdate) / (7 * 24 * 60 * 60 * 1000));
}

function remainingWeeks(birthdate = new Date(), lifespan = AVERAGE_LIFESPAN) {
  const death = new Date(birthdate);
  death.setFullYear(death.getFullYear() + lifespan)

  const now = new Date();

  return Math.floor((death - now) / (7 * 24 * 60 * 60 * 1000));
}

export function paintCanvas(
  cvs,
  birthdate = new Date(),
  lifespan = AVERAGE_LIFESPAN,
  style = {},
) {
  if (cvs === null || cvs === undefined) {
    throw Error("Failed to provide a canvas");
  }

  style = {
    color: {
      background: "#392b35",
      border: "#d1bfb0",
      past: "#bb474f",
      present: "#7a9c96",
      future: "#486b7f",
      ...style.color,
    },
    margin: style.margin ?? 20,
    padding: style.padding ?? 5,
    border: style.border ?? 2,
  };

  console.info(birthdate, lifespan);

  const width = cvs.width;
  const height = cvs.height;

  const totalBoxes = totalWeeks(birthdate, lifespan);
  const remainingBoxes = remainingWeeks(birthdate, lifespan);

  const fits = (size) => {
    let cols = Math.floor((width - style.margin * 2) / (size + style.padding));
    let rows = Math.floor((height - style.margin * 2) / (size + style.padding));
    return cols * rows;
  };

  let boxSize = 0;
  while (fits(boxSize + 1) >= totalBoxes) {
    boxSize++;
  }
  if (boxSize < 1) {
    throw Error("Could not fit all weeks on canvas");
  }

  const cols = Math.floor((width - style.margin * 2) / (boxSize + style.padding));
  const rows = Math.ceil(totalBoxes / cols);
  const widthMargin = Math.floor((width - cols * (boxSize + style.padding)) / 2);
  const heightMargin = Math.floor((height - rows * (boxSize + style.padding)) / 2);

  const ctx = cvs.getContext("2d");

  ctx.fillStyle = style.color.background;
  ctx.fillRect(0, 0, width, height);

  let drawnBoxes = 0;
  let x = widthMargin;
  let y = heightMargin;

  const draw = (count, fill) => {
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = style.color.border;
      ctx.fillRect(x, y, boxSize, boxSize);
      ctx.fillStyle = fill;
      ctx.fillRect(
        x + style.border,
        y + style.border,
        boxSize - style.border * 2,
        boxSize - style.border * 2,
      );

      drawnBoxes++;
      if (drawnBoxes % cols == 0) {
        x = widthMargin;
        y += boxSize + style.padding;
      } else {
        x += boxSize + style.padding;
      }
    }
  };

  draw(totalBoxes - remainingBoxes, style.color.past);
  draw(1, style.color.present);
  draw(remainingBoxes - 1, style.color.future);
}

export function formToCanvas() {
  const form = document.createElement('form');
  form.name = 'weeksleft'

  const inputs = [
    {
      name: 'birthdate',
      label: 'When were you born?',
      type: 'date',
    },
    {
      name: 'lifespan',
      label: 'How long will you live?',
      type: 'number',
      value: AVERAGE_LIFESPAN,
    },
    {
      name: 'submit',
      label: 'Whats left?',
      type: 'submit',
      value: 'Lets see!',
    },
  ]

  form.append(...inputs.map((i) => {
    const input = document.createElement('input');
    input.type = i.type
    input.name = i.name
    if (i.value !== undefined && i.value !== null) {
      input.value = i.value;
    }

    const label = document.createElement('label');
    label.htmlFor = i.name;
    label.textContent = i.label;

    const set = document.createElement('fieldset');
    set.append(label, input);

    return set;
  }))

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const cvs = document.createElement('canvas');
    cvs.width = 1920;
    cvs.height = 1080;

    const data = new FormData(form);

    paintCanvas(cvs, new Date(data.get('birthdate')), +data.get('lifespan'));
    form.replaceWith(cvs);
  })

  return form;
}
