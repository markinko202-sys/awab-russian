# Awab · Russian

Static site (works on GitHub Pages). Open `index.html`.

## Cross-device progress (optional mini database)

Progress (homework, opened verbs, theme) is saved in the browser by default. To share it between PC and phone:

1. Create a free Firebase project, enable **Firestore Database** (production mode).
2. Rules → paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /progress/{key} {
      allow read, write: if true;
    }
  }
}
```

3. Project settings → copy `projectId` and the Web `apiKey` into `sync-config.js`.
4. Give the student a link with a private key: `https://<user>.github.io/awab-russian/?k=SOMELONGRANDOMKEY`

Open the same link on any device and the progress follows. The key in the link works like a password, so make it long and random.
