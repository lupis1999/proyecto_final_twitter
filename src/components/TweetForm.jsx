import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function TweetForm({ onTweetCreated }) {
  const [text, setText] = useState("");
  const { user } = useAuth();

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!text.trim()) {
      return;
    }

    const tweets =
      JSON.parse(localStorage.getItem("tweets")) || [];

    const newTweet = {
      id: Date.now(),
      text: text.trim(),
      author: user.name,
      email: user.email,
      createdAt: new Date().toISOString(),
    };

    const updatedTweets = [newTweet, ...tweets];

    localStorage.setItem(
      "tweets",
      JSON.stringify(updatedTweets)
    );

    setText("");

    // Avisamos a Home que se creó un tweet
    onTweetCreated(newTweet);
  };

  return (
    <section className="tweet-composer">

      <div className="tweet-composer-header">

        <div className="avatar">
          {user.name.charAt(0).toUpperCase()}
        </div>

        <span>
          ¿Qué está pasando?
        </span>

      </div>

      <form onSubmit={handleSubmit}>

        <textarea
          placeholder="Escribe algo..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={280}
        />

        <div className="tweet-footer">

          <span className="character-count">
            {text.length}/280
          </span>

          <button type="submit">
            Publicar
          </button>

        </div>

      </form>

    </section>
  );
}

