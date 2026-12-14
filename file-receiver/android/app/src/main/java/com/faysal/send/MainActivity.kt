package com.faysal.send

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.provider.OpenableColumns
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import java.io.File
import java.net.DatagramPacket
import java.net.DatagramSocket
import java.net.HttpURLConnection
import java.net.Inet4Address
import java.net.InetAddress
import java.net.SocketTimeoutException
import java.net.URL
import java.net.URLEncoder
import java.util.concurrent.Executors

class MainActivity : Activity() {

    private var host: String? = null
    private var wifiNet: Network? = null
    private lateinit var statusTv: TextView
    private lateinit var nameEt: EditText
    private lateinit var galleryBtn: Button
    private lateinit var fileBtn: Button
    private lateinit var retryBtn: Button
    private lateinit var listBox: LinearLayout
    private val io = Executors.newSingleThreadExecutor()
    private val ui = Handler(Looper.getMainLooper())

    private val REQ_IMG = 11
    private val REQ_FILE = 12

    private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        buildUi()
        bindWifi()
        handleStart(intent)
    }

    override fun onNewIntent(intent: Intent?) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleStart(intent)
    }

    private fun buildUi() {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(18), dp(28), dp(18), dp(18))
            setBackgroundColor(0xFF14110F.toInt())
        }
        root.addView(TextView(this).apply {
            text = "ফয়সাল কম্পিউটার এন্ড স্টুডিও"
            textSize = 20f
            setTextColor(0xFFF5B84A.toInt())
            gravity = Gravity.CENTER
        })
        statusTv = TextView(this).apply {
            textSize = 15f
            setTextColor(0xFFF3E9DC.toInt())
            gravity = Gravity.CENTER
            setPadding(0, dp(12), 0, dp(12))
        }
        root.addView(statusTv)
        retryBtn = Button(this).apply {
            text = "আবার খুঁজুন"
            visibility = View.GONE
            setOnClickListener { discover() }
        }
        root.addView(retryBtn)
        nameEt = EditText(this).apply {
            hint = "আপনার নাম (ঐচ্ছিক)"
            setHintTextColor(0xFF8A7B6E.toInt())
            setTextColor(0xFFFFFFFF.toInt())
            setSingleLine()
        }
        root.addView(nameEt)
        galleryBtn = Button(this).apply {
            text = "🖼  গ্যালারি থেকে ছবি বাছুন"
            textSize = 17f
            isEnabled = false
            setOnClickListener { pickImages() }
        }
        root.addView(galleryBtn)
        fileBtn = Button(this).apply {
            text = "📄  PDF / Word / Excel বাছুন"
            textSize = 17f
            isEnabled = false
            setOnClickListener { pickFiles() }
        }
        root.addView(fileBtn)
        listBox = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        root.addView(ScrollView(this).apply { addView(listBox) },
            LinearLayout.LayoutParams(-1, 0, 1f))
        setContentView(root)
    }

    @Suppress("DEPRECATION")
    private fun bindWifi() {
        try {
            val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
            for (n in cm.allNetworks) {
                val caps = cm.getNetworkCapabilities(n) ?: continue
                if (caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)) {
                    cm.bindProcessToNetwork(n)
                    wifiNet = n
                    break
                }
            }
        } catch (e: Exception) {
        }
    }

    private fun handleStart(i: Intent?) {
        val data = i?.data
        val h = if (data != null && data.scheme == "faysal") data.getQueryParameter("host") else null
        if (h != null) {
            setHost(h)
            return
        }
        val saved = getSharedPreferences("p", 0).getString("host", null)
        if (saved != null) {
            status("দোকানের সাথে সংযোগ দেখছি…")
            io.execute {
                val ok = try {
                    val c = URL("http://$saved/ping").openConnection() as HttpURLConnection
                    c.connectTimeout = 1500
                    c.readTimeout = 1500
                    c.responseCode == 200
                } catch (e: Exception) {
                    false
                }
                ui.post { if (ok) setHost(saved) else discover() }
            }
        } else {
            discover()
        }
    }

    private fun status(s: String) {
        statusTv.text = s
    }

    private fun setHost(h: String) {
        host = h
        getSharedPreferences("p", 0).edit().putString("host", h).apply()
        status("✅ দোকানের সাথে যুক্ত হয়েছে")
        galleryBtn.isEnabled = true
        fileBtn.isEnabled = true
        retryBtn.visibility = View.GONE
    }

    private fun broadcastTargets(): List<String> {
        val l = mutableListOf("255.255.255.255")
        try {
            val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
            val n = wifiNet
            if (n != null) {
                cm.getLinkProperties(n)?.linkAddresses?.forEach { la ->
                    val a = la.address
                    if (a is Inet4Address) {
                        val b = a.address
                        val ip = ((b[0].toInt() and 255) shl 24) or ((b[1].toInt() and 255) shl 16) or
                                ((b[2].toInt() and 255) shl 8) or (b[3].toInt() and 255)
                        val p = la.prefixLength
                        val mask = if (p == 0) 0 else (-1 shl (32 - p))
                        val bc = ip or mask.inv()
                        l.add("${(bc ushr 24) and 255}.${(bc ushr 16) and 255}.${(bc ushr 8) and 255}.${bc and 255}")
                    }
                }
            }
        } catch (e: Exception) {
        }
        return l
    }

    private fun discover() {
        status("দোকান খুঁজছি… (দোকানের WiFi-তে যুক্ত আছেন তো?)")
        retryBtn.visibility = View.GONE
        io.execute {
            var found: String? = null
            try {
                DatagramSocket().use { s ->
                    s.broadcast = true
                    s.soTimeout = 1200
                    val msg = "FAYSAL_FIND".toByteArray()
                    var round = 0
                    while (round < 4 && found == null) {
                        for (t in broadcastTargets()) {
                            try {
                                s.send(DatagramPacket(msg, msg.size, InetAddress.getByName(t), 8081))
                            } catch (e: Exception) {
                            }
                        }
                        try {
                            val buf = ByteArray(64)
                            val p = DatagramPacket(buf, buf.size)
                            s.receive(p)
                            val r = String(p.data, 0, p.length)
                            if (r.startsWith("FAYSAL|")) {
                                found = p.address.hostAddress + ":" + r.substring(7)
                            }
                        } catch (e: SocketTimeoutException) {
                        }
                        round++
                    }
                }
            } catch (e: Exception) {
            }
            val f = found
            ui.post {
                if (f != null) setHost(f) else {
                    status("❌ দোকান পাওয়া যায়নি। দোকানের WiFi-তে যুক্ত হয়ে আবার চেষ্টা করুন।")
                    retryBtn.visibility = View.VISIBLE
                }
            }
        }
    }

    private fun pickImages() {
        val i = Intent(Intent.ACTION_GET_CONTENT).apply {
            type = "image/*"
            putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true)
            addCategory(Intent.CATEGORY_OPENABLE)
        }
        startActivityForResult(Intent.createChooser(i, "ছবি বাছুন"), REQ_IMG)
    }

    private fun pickFiles() {
        val i = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
            type = "*/*"
            addCategory(Intent.CATEGORY_OPENABLE)
            putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true)
            putExtra(
                Intent.EXTRA_MIME_TYPES, arrayOf(
                    "application/pdf", "application/msword",
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                    "application/vnd.ms-excel",
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                )
            )
        }
        startActivityForResult(i, REQ_FILE)
    }

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (resultCode != RESULT_OK || data == null) return
        val uris = mutableListOf<Uri>()
        val cd = data.clipData
        if (cd != null) {
            for (k in 0 until cd.itemCount) uris.add(cd.getItemAt(k).uri)
        } else data.data?.let { uris.add(it) }
        if (uris.isNotEmpty()) sendAll(uris)
    }

    private fun sendAll(uris: List<Uri>) {
        val h = host ?: return
        val sender = nameEt.text.toString().trim()
        val rows = uris.map { u ->
            val tv = TextView(this).apply {
                textSize = 14f
                setTextColor(0xFFF3E9DC.toInt())
                setPadding(0, dp(6), 0, dp(6))
                text = "⏳ ${metaName(u)}"
            }
            listBox.addView(tv, 0)
            tv
        }
        io.execute {
            uris.forEachIndexed { idx, u ->
                val name = metaName(u)
                ui.post { rows[idx].text = "⬆️ $name পাঠানো হচ্ছে…" }
                val ok = try {
                    upload(h, u, name, sender)
                } catch (e: Exception) {
                    false
                }
                ui.post {
                    rows[idx].text = (if (ok) "✅ " else "❌ ") + name
                    rows[idx].setTextColor(if (ok) 0xFF6FDC8C.toInt() else 0xFFFF7B7B.toInt())
                }
            }
        }
    }

    private fun metaName(u: Uri): String {
        var name: String? = null
        try {
            contentResolver.query(u, null, null, null, null)?.use { c ->
                if (c.moveToFirst()) {
                    val i = c.getColumnIndex(OpenableColumns.DISPLAY_NAME)
                    if (i >= 0) name = c.getString(i)
                }
            }
        } catch (e: Exception) {
        }
        var n = name ?: "file_${System.currentTimeMillis()}"
        if (!n.contains('.')) {
            val ext = when (contentResolver.getType(u)) {
                "image/jpeg" -> ".jpg"
                "image/png" -> ".png"
                "image/webp" -> ".webp"
                "image/heic" -> ".heic"
                "application/pdf" -> ".pdf"
                else -> ".jpg"
            }
            n += ext
        }
        return n
    }

    private fun upload(h: String, u: Uri, name: String, sender: String): Boolean {
        var size = -1L
        try {
            contentResolver.query(u, null, null, null, null)?.use { c ->
                if (c.moveToFirst()) {
                    val i = c.getColumnIndex(OpenableColumns.SIZE)
                    if (i >= 0 && !c.isNull(i)) size = c.getLong(i)
                }
            }
        } catch (e: Exception) {
        }
        var tmp: File? = null
        if (size <= 0) {
            tmp = File.createTempFile("up", ".tmp", cacheDir)
            contentResolver.openInputStream(u)!!.use { ins -> tmp.outputStream().use { ins.copyTo(it) } }
            size = tmp.length()
        }
        try {
            val c = URL("http://$h/upload").openConnection() as HttpURLConnection
            c.requestMethod = "POST"
            c.doOutput = true
            c.connectTimeout = 5000
            c.readTimeout = 60000
            c.setFixedLengthStreamingMode(size)
            c.setRequestProperty("X-Filename", URLEncoder.encode(name, "UTF-8").replace("+", "%20"))
            c.setRequestProperty("X-Sender", URLEncoder.encode(sender, "UTF-8").replace("+", "%20"))
            val ins = if (tmp != null) tmp.inputStream() else contentResolver.openInputStream(u)!!
            ins.use { i -> c.outputStream.use { o -> i.copyTo(o, 65536) } }
            return c.responseCode == 200
        } finally {
            tmp?.delete()
        }
    }
}
