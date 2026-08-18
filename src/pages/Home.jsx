import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import TweetForm from "../components/TweetForm";

export default function Home() {
  const { user, logout } = useAuth();

  const [tweets, setTweets] = useState([]);
  const [activePage, setActivePage] = useState("Inicio");

  const [search, setSearch] = useState("");

  const [comments, setComments] = useState({});
  const [commentText, setCommentText] = useState({});

  const [notifications, setNotifications] = useState([]);

  // =========================
  // CARGAR TWEETS
  // =========================

  useEffect(() => {
    const savedTweets =
      JSON.parse(localStorage.getItem("tweets")) || [];

    setTweets(savedTweets);

    const savedNotifications =
      JSON.parse(
        localStorage.getItem("notifications")
      ) || [];

    setNotifications(savedNotifications);
  }, []);

  // =========================
  // CREAR TWEET
  // =========================

  const handleTweetCreated = (newTweet) => {
    setTweets((currentTweets) => [
      newTweet,
      ...currentTweets,
    ]);
  };

  // =========================
  // LIKE
  // =========================

  const handleLike = (tweetId) => {
    const updatedTweets = tweets.map((tweet) => {
      if (tweet.id !== tweetId) {
        return tweet;
      }

      const likedBy =
        tweet.likedBy || [];

      const alreadyLiked =
        likedBy.includes(user.email);

      return {
        ...tweet,

        likedBy: alreadyLiked
          ? likedBy.filter(
              (email) =>
                email !== user.email
            )
          : [...likedBy, user.email],
      };
    });

    setTweets(updatedTweets);

    localStorage.setItem(
      "tweets",
      JSON.stringify(updatedTweets)
    );
  };

  // =========================
  // ELIMINAR TWEET
  // =========================

  const handleDelete = (tweetId) => {
    const tweet = tweets.find(
      (tweet) => tweet.id === tweetId
    );

    if (!tweet) {
      return;
    }

    // Solo puede eliminar el dueño
    if (tweet.email !== user.email) {
      alert(
        "Solo puedes eliminar tus propios tweets."
      );

      return;
    }

    const confirmed = window.confirm(
      "¿Seguro que quieres eliminar este tweet?"
    );

    if (!confirmed) {
      return;
    }

    const updatedTweets = tweets.filter(
      (tweet) => tweet.id !== tweetId
    );

    setTweets(updatedTweets);

    localStorage.setItem(
      "tweets",
      JSON.stringify(updatedTweets)
    );
  };

  // =========================
  // COMENTAR
  // =========================

  const handleComment = (tweetId) => {
    const text =
      commentText[tweetId]?.trim();

    if (!text) {
      return;
    }

    const updatedTweets = tweets.map(
      (tweet) => {
        if (tweet.id !== tweetId) {
          return tweet;
        }

        const currentComments =
          tweet.comments || [];

        const newComment = {
          id: Date.now(),

          author: user.name,

          email: user.email,

          text,

          createdAt:
            new Date().toISOString(),
        };

        return {
          ...tweet,

          comments: [
            ...currentComments,
            newComment,
          ],
        };
      }
    );

    setTweets(updatedTweets);

    localStorage.setItem(
      "tweets",
      JSON.stringify(updatedTweets)
    );

    setCommentText({
      ...commentText,
      [tweetId]: "",
    });
  };

  // =========================
  // BUSCAR
  // =========================

  const filteredTweets = tweets.filter(
    (tweet) => {
      const query =
        search.toLowerCase();

      return (
        tweet.text
          .toLowerCase()
          .includes(query) ||
        tweet.author
          .toLowerCase()
          .includes(query)
      );
    }
  );

  // =========================
  // NAVEGACIÓN
  // =========================

  const handleNavigation = (page) => {
    setActivePage(page);

    setSearch("");
  };

  // =========================
  // CONTENIDO
  // =========================

  const renderContent = () => {
    // =========================
    // INICIO
    // =========================

    if (activePage === "Inicio") {
      return (
        <>
          <header className="header">
            <h1>Inicio</h1>
          </header>

          <section className="profile-card">
            <div className="profile-avatar">
              {user.name
                .charAt(0)
                .toUpperCase()}
            </div>

            <h2>{user.name}</h2>

            <p>
              @{user.email.split("@")[0]}
            </p>
          </section>

          <TweetForm
            onTweetCreated={
              handleTweetCreated
            }
          />

          <TweetList
            tweets={tweets}
            user={user}
            handleLike={handleLike}
            handleDelete={handleDelete}
            handleComment={
              handleComment
            }
            commentText={commentText}
            setCommentText={
              setCommentText
            }
          />
        </>
      );
    }

    // =========================
    // EXPLORAR
    // =========================

    if (activePage === "Explorar") {
      return (
        <>
          <header className="header">
            <h1>Explorar</h1>
          </header>

          <div className="explore-search">
            <input
              type="text"
              placeholder="Buscar tweets o personas..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />
          </div>

          <TweetList
            tweets={filteredTweets}
            user={user}
            handleLike={handleLike}
            handleDelete={handleDelete}
            handleComment={
              handleComment
            }
            commentText={commentText}
            setCommentText={
              setCommentText
            }
          />
        </>
      );
    }

    // =========================
    // NOTIFICACIONES
    // =========================

    if (activePage === "Notificaciones") {
      return (
        <>
          <header className="header">
            <h1>Notificaciones</h1>
          </header>

          <div className="page-box">

            <div className="notification">
              ❤️
              <span>
                Tus nuevos likes aparecerán
                aquí.
              </span>
            </div>

            <div className="notification">
              💬
              <span>
                Los comentarios de tus tweets
                aparecerán aquí.
              </span>
            </div>

            <div className="notification">
              👋
              <span>
                ¡Bienvenido a tu red social!
              </span>
            </div>

          </div>
        </>
      );
    }

    // =========================
    // MENSAJES
    // =========================

    if (activePage === "Mensajes") {
      return (
        <>
          <header className="header">
            <h1>Mensajes</h1>
          </header>

          <div className="messages-page">

            <div className="message-user">
              <div className="avatar">
                A
              </div>

              <div>
                <strong>
                  Ana
                </strong>

                <p>
                  ¡Hola! Bienvenido a la
                  aplicación 👋
                </p>
              </div>
            </div>

            <div className="message-user">
              <div className="avatar">
                M
              </div>

              <div>
                <strong>
                  Miguel
                </strong>

                <p>
                  ¿Ya viste las nuevas
                  publicaciones?
                </p>
              </div>
            </div>

          </div>
        </>
      );
    }

    // =========================
    // PERFIL
    // =========================

    if (activePage === "Perfil") {
      const myTweets = tweets.filter(
        (tweet) =>
          tweet.email === user.email
      );

      return (
        <>
          <header className="header">
            <h1>Perfil</h1>
          </header>

          <section className="profile-large">

            <div className="profile-cover"></div>

            <div className="profile-info">

              <div className="profile-avatar large">
                {user.name
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <h2>{user.name}</h2>

              <p>
                @{user.email.split("@")[0]}
              </p>

              <p className="profile-email">
                {user.email}
              </p>

              <div className="profile-stats">
                <strong>
                  {myTweets.length}
                </strong>

                <span>
                  Publicaciones
                </span>
              </div>

            </div>

          </section>

          <div className="profile-tweets">
            <h2>
              Mis publicaciones
            </h2>

            <TweetList
              tweets={myTweets}
              user={user}
              handleLike={handleLike}
              handleDelete={
                handleDelete
              }
              handleComment={
                handleComment
              }
              commentText={
                commentText
              }
              setCommentText={
                setCommentText
              }
            />
          </div>
        </>
      );
    }
  };

  return (
    <div className="twitter-container">

      {/* =========================
          SIDEBAR
      ========================= */}

      <aside className="sidebar">

        <div className="logo">
          𝕏
        </div>

        <nav>

          <button
            className={`nav-item ${
              activePage === "Inicio"
                ? "active"
                : ""
            }`}
            onClick={() =>
              handleNavigation("Inicio")
            }
          >
            🏠
            <span>Inicio</span>
          </button>

          <button
            className={`nav-item ${
              activePage === "Explorar"
                ? "active"
                : ""
            }`}
            onClick={() =>
              handleNavigation("Explorar")
            }
          >
            🔍
            <span>Explorar</span>
          </button>

          <button
            className={`nav-item ${
              activePage === "Notificaciones"
                ? "active"
                : ""
            }`}
            onClick={() =>
              handleNavigation(
                "Notificaciones"
              )
            }
          >
            🔔
            <span>
              Notificaciones
            </span>
          </button>

          <button
            className={`nav-item ${
              activePage === "Mensajes"
                ? "active"
                : ""
            }`}
            onClick={() =>
              handleNavigation(
                "Mensajes"
              )
            }
          >
            ✉️
            <span>Mensajes</span>
          </button>

          <button
            className={`nav-item ${
              activePage === "Perfil"
                ? "active"
                : ""
            }`}
            onClick={() =>
              handleNavigation("Perfil")
            }
          >
            👤
            <span>Perfil</span>
          </button>

        </nav>

        <button
          className="logout-button"
          onClick={logout}
        >
          Cerrar sesión
        </button>

      </aside>


      {/* =========================
          CONTENIDO
      ========================= */}

      <main className="main-content">
        {renderContent()}
      </main>


      {/* =========================
          SIDEBAR DERECHO
      ========================= */}

      <aside className="right-sidebar">

        <div className="search-box">

          <input
            type="text"
            placeholder="Buscar"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);

              if (activePage !== "Explorar") {
                setActivePage("Explorar");
              }
            }}
          />

        </div>

        <div className="panel">

          <h2>
            ¿Qué está pasando?
          </h2>

          <p>
            Explora las conversaciones
            más interesantes.
          </p>

        </div>

        <div className="panel">

          <h2>
            A quién seguir
          </h2>

          <p>
            Encuentra personas
            interesantes para seguir.
          </p>

        </div>

      </aside>

    </div>
  );
}


/* =================================
   COMPONENTE DE LISTA DE TWEETS
================================= */

function TweetList({
  tweets,
  user,
  handleLike,
  handleDelete,
  handleComment,
  commentText,
  setCommentText,
}) {
  if (tweets.length === 0) {
    return (
      <div className="empty-tweets">
        <h2>
          No hay publicaciones
        </h2>

        <p>
          Todavía no hay tweets para
          mostrar.
        </p>
      </div>
    );
  }

  return (
    <section className="tweets-list">

      {tweets.map((tweet) => {

        const likedBy =
          tweet.likedBy || [];

        const comments =
          tweet.comments || [];

        const liked =
          likedBy.includes(
            user.email
          );

        return (
          <article
            className="tweet"
            key={tweet.id}
          >

            <div className="tweet-header">

              <div className="avatar">
                {tweet.author
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div className="tweet-user">

                <span className="username">
                  {tweet.author}
                </span>

                <span className="handle">
                  @{tweet.email.split("@")[0]}
                </span>

              </div>

            </div>


            <div className="tweet-content">
              {tweet.text}
            </div>


            <div className="tweet-date">
              {new Date(
                tweet.createdAt
              ).toLocaleString()}
            </div>


            {/* =========================
                ACCIONES
            ========================= */}

            <div className="tweet-actions-bar">

              <button
                className={`tweet-action ${
                  liked
                    ? "liked"
                    : ""
                }`}
                onClick={() =>
                  handleLike(tweet.id)
                }
              >
                {liked ? "❤️" : "♡"}

                <span>
                  {likedBy.length}
                </span>
              </button>


              <button
                className="tweet-action"
                onClick={() => {
                  document
                    .getElementById(
                      `comment-${tweet.id}`
                    )
                    ?.focus();
                }}
              >
                💬

                <span>
                  {comments.length}
                </span>
              </button>


              {tweet.email ===
                user.email && (
                <button
                  className="tweet-action delete"
                  onClick={() =>
                    handleDelete(
                      tweet.id
                    )
                  }
                >
                  🗑️
                </button>
              )}

            </div>


            {/* =========================
                COMENTARIOS
            ========================= */}

            {comments.length > 0 && (
              <div className="comments">

                {comments.map(
                  (comment) => (
                    <div
                      className="comment"
                      key={comment.id}
                    >

                      <div className="comment-avatar">
                        {comment.author
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="comment-body">

                        <strong>
                          {comment.author}
                        </strong>

                        <p>
                          {comment.text}
                        </p>

                      </div>

                    </div>
                  )
                )}

              </div>
            )}


            {/* =========================
                ESCRIBIR COMENTARIO
            ========================= */}

            <div className="comment-form">

              <input
                id={`comment-${tweet.id}`}
                type="text"
                placeholder="Escribe un comentario..."
                value={
                  commentText[
                    tweet.id
                  ] || ""
                }
                onChange={(e) =>
                  setCommentText({
                    ...commentText,

                    [tweet.id]:
                      e.target.value,
                  })
                }
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter"
                  ) {
                    handleComment(
                      tweet.id
                    );
                  }
                }}
              />

              <button
                onClick={() =>
                  handleComment(
                    tweet.id
                  )
                }
              >
                Comentar
              </button>

            </div>

          </article>
        );
      })}

    </section>
  );
}
