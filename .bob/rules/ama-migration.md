# tWAS → Liberty 移行ルール

- Premium Package for Javaを使用したWebSphere Application ServerからLibertyへの移行作業では、必ず migration plan 配下にある AMA の移行バンドルを最優先の入力として扱うこと。
- Liberty の server.xml は新しく作らず、migration planにある`server.xml` をベースにすること。フィーチャー、データソース、JNDI 名などは AMA の出力をそのまま使うこと。
- AMA の server.xml から変更・削除する場合は、変更前にその理由を説明すること。
- テストの際にはREADMEを参照し、エンドポイントやパラメーターを確認すること。
- ユーザーへの質問や結果の報告等、ユーザーに提示する文章は日本語で記載すること。
- 移行が完了したら確認用のURLをユーザーに提示すること。

## Liberty の起動

- `mvn liberty:start` は、execute_command の `background: true` で実行すること。前景で実行すると、コマンド終了時にサーバープロセスも終了する。
- 起動後は、別のコマンドで `curl` を実行し、200 を確認すること。起動したのと同じコマンド内の確認だけでは成功としない。
- 応答がない場合は、再起動する前に `messages.log` を確認すること。