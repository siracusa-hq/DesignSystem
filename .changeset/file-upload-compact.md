---
'@siracusahq/design-system': minor
---

FileUpload: 業務画面向けに詰めた形にする（枠は 2 行・一覧は 1 ファイル 1 行・文と読み上げの名前は日本語が既定。見た目が変わる）。枠の中の［ファイルを選択］（FileUploadTrigger）でキーボードからも開けるようにし（これまでは枠がフォーカスを受けず、キーボードで開けなかった）、受け付けるファイルの案内を accept・maxSize・maxFiles から作る。追加できなかったファイルと理由を出す FileUploadErrors を足す。同じファイルは 1 つにまとめ、maxFiles は選んであるファイルと合わせて数え、上限までは入れて超えた分だけを too-many-files で onReject に渡す（これまでは 1 回のドロップの中でしか数えず、超えると全部を受け付けなかった）。
