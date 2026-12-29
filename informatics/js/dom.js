/** Создаёт элемент с необязательным классом и безопасной вставкой текста. */
export function createElement(tag, className = '', text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function showLoadState(host, message, retry = null) {
  host.replaceChildren(createElement('p', '', message));
  host.hidden = false;
  if (retry) {
    const button = createElement('button', 'retry-button', 'Попробовать снова');
    button.type = 'button';
    button.onclick = retry;
    host.append(button);
  }
}
