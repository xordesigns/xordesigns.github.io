const PAGE_SIZE = 9;
let CURRENT_PAGE = 0;

const grid = document.getElementById("grid");
const dialog = document.getElementById("dialog");
const dialogContent = document.getElementById("dialogcontent");
const dialogClose = document.getElementById("dialogclose");

let cards = DEBUG ? createTestCards(20) : cardData.cards;

function createTestCards(amount) {
  let ret = [];

  for (let i = 0; i < amount; i++) {
    ret.push({
      id: i,
      name: `card-${i}`,
      type: "Function",
      subtype: null,
      effects: {
        function: { slots: [1, 2, 3], text: `this is card ${i}` },
        interrupt: { text: "this is an interrupt effect" },
      },
    });
  }

  return ret;
}

function renderCard(card) {
  const cardElement = document.createElement(DEBUG ? "div" : "img");
  if (DEBUG) {
    cardElement.textContent = card.name;
    cardElement.style =
      "width: 100px; height: 100px; background-color: indianred;";
  } else {
    cardElement.src = `../assets/cards/${card.id}.png`;
    cardElement.classList.add("card");
  }

  cardElement.addEventListener("click", () => {
    showCardDialog(card);
  });

  grid.appendChild(cardElement);
}

function renderCards(cards, pageIndex = 0) {
  let isMultiPage = cards.length > PAGE_SIZE;
  let totalPages = isMultiPage ? Math.trunc(cards.length / PAGE_SIZE) + 1 : 1;

  if (pageIndex < 0 || pageIndex >= totalPages) {
    return;
  }

  console.log(`rendering page with index ${pageIndex}`);
  CURRENT_PAGE = pageIndex;
  appendPageButtons(totalPages);

  // clear the grid for the new search results
  grid.replaceChildren();

  // render the current page of cards
  let startIndex = isMultiPage ? pageIndex * PAGE_SIZE : 0;
  let endIndex = startIndex + PAGE_SIZE;
  if (endIndex > cards.length) {
    endIndex = cards.length;
  }

  for (let i = startIndex; i < endIndex; i++) {
    renderCard(cards[i]);
  }
}

function appendPageButtons(totalPages) {
  const pages = document.getElementById("pages");
  pages.replaceChildren();

  for (let i = 0; i < totalPages; i++) {
    let button = document.createElement("button");
    button.textContent = i + 1;
    button.addEventListener("click", (e) => {
      let targetPageIndex = +e.target.textContent - 1;

      if (targetPageIndex !== CURRENT_PAGE) {
        renderCards(cards, targetPageIndex);
      }
    });

    if (i === CURRENT_PAGE) {
      button.classList.add("currentpage");
    }

    pages.appendChild(button);
  }
}

function searchCards(searchText) {
  if (searchText.length !== 0) {
    // parse search text and set current card results
    // cards = filterCards(cards, searchText);
  }

  renderCards(cards);
}

function showCardDialog(card) {
  dialogContent.innerHTML = `
    <h1>${card.name}</h1>
    <h3>${card.type}${card.subtype ? "-" + card.subtype : ""}</h3>
    <hr/>
    <p>${Object.values(card.effects).reduce((acc, current) => acc + `<br/>[${current.slots ? current.slots.join("/") : "!"}]: ${current.text}`, "")}</p>
  `;

  dialog.showModal();
}

document
  .getElementById("prevpage")
  .addEventListener("click", () => renderCards(cards, CURRENT_PAGE - 1));
document
  .getElementById("nextpage")
  .addEventListener("click", () => renderCards(cards, CURRENT_PAGE + 1));

dialogClose.addEventListener("click", () => {
  dialog.close();
});

searchCards(cards);
