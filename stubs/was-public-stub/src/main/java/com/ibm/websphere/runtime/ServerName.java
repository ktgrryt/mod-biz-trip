package com.ibm.websphere.runtime;

/**
 * ビルド専用のスタブ。WebSphere Application Server の was_public.jar と同じ公開シグネチャのうち、
 * このアプリが呼ぶものだけを写している（IBM のコードは含まない）。WAR には含めない（pom.xml の maven-war-plugin の packagingExcludes で除外）。
 * 実行時は tWAS が持つ本物のクラスが使われるため、クラス名・static・引数・戻り値の型は本物と一致させること。
 */
public class ServerName {

    public static String getDisplayName() {
        throw new UnsupportedOperationException("ビルド専用のスタブです。実行時は WebSphere 側のクラスが使われます");
    }

    public static String getFullName() {
        throw new UnsupportedOperationException("ビルド専用のスタブです。実行時は WebSphere 側のクラスが使われます");
    }
}
